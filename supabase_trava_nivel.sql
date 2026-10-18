-- ===========================================================================
--  TRAVA DE NÍVEL DO ADMIN LOCAL (Pendência 1)          18/10
--  Rodar no SQL Editor do Supabase. Pode rodar mais de uma vez.
--
--  Motivo: as policies de users dão ao Admin Local "igualdade" dentro da
--  própria igreja, mas NÃO impedem que ele grave nivel='admin_dist' (ou
--  'admin_local') numa linha – nem que suba o nível de quem quiser.
--  O app já trava na interface; esta trigger é a trava do SERVIDOR.
--
--  Regras que a trigger impõe (antes mesmo do RLS):
--    · só o Admin Distrital cria ou altera usuário com nível de administrador;
--    · o Admin Local só grava usuários na própria igreja;
--    · ninguém "promove" um administrador de nível (nem rebaixa) sem ser
--      Admin Distrital;
--    · quem roda SQL no painel / service_role não passa pela trigger
--      (auth.uid() nulo) – por isso o cadastro inicial continua de boa.
-- ===========================================================================

create or replace function public.users_trava_nivel() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  meu uuid := auth.uid();
  nv  text;
begin
  if meu is null then return new; end if;          -- SQL Editor / service_role: não trava
  select nivel into nv from public.users where auth_id = meu;
  if nv = 'admin_dist' then return new; end if;    -- Admin Distrital pode tudo

  -- ninguém rebaixa o nível de um usuário que já é administrador
  if tg_op = 'UPDATE' and old.nivel in ('admin_local','admin_dist')
     and new.nivel is distinct from old.nivel then
    raise exception 'Nível de administrador só é alterado pelo Admin Distrital';
  end if;

  -- criação ou promoção a administrador: só o Admin Distrital
  if new.nivel in ('admin_local','admin_dist')
     and (tg_op = 'INSERT' or new.nivel is distinct from old.nivel) then
    raise exception 'Somente o Admin Distrital cadastra ou promove administradores';
  end if;

  -- Admin Local: linha tem que ser da própria igreja
  if nv = 'admin_local' and new.church_id is distinct from public.minha_igreja() then
    raise exception 'Admin Local só grava usuários na própria igreja';
  end if;

  return new;
end $$;

drop trigger if exists users_trava_nivel on public.users;
create trigger users_trava_nivel
  before insert or update on public.users
  for each row execute function public.users_trava_nivel();

-- Conferir que nasceu certo (tem que listar a função e o trigger):
select tgname from pg_trigger
 where tgrelid = 'public.users'::regclass and not tgisinternal;
