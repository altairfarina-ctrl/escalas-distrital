-- ===========================================================================
--  AUTOR DA ESCALA (Pendência 4)                        18/10
--  Rodar no SQL Editor do Supabase. Pode rodar mais de uma vez.
--
--  Motivo: quando o usuário é excluído, o FK events.created_by -> users é
--  'on delete set null' (a escala FICA, só perde o vínculo). Com este campo
--  de texto, a escala continua mostrando "lançada por X" mesmo depois de X
--  sair do sistema.
--
--  O app já grava/lê o campo; enquanto esta coluna não existir, ele funciona
--  normalmente sem o autor (sem quebrar nada).
-- ===========================================================================

alter table public.events add column if not exists autor_nome text;

-- Conferir:
select column_name, data_type from information_schema.columns
 where table_schema = 'public' and table_name = 'events' order by ordinal_position;
