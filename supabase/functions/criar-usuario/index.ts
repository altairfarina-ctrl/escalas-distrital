// ==========================================================================
// Edge Function "criar-usuario" — Agenda Distrital (Distrito Ivailândia/ANP)
//
// Cria / exclui / redefini contas no Supabase Auth pela ADMIN API (chave de
// serviço), que NÃO tem o limite de "contas novas por hora" do signUp
// público do plano gratuito, e também resolve a conta órfã que ficava
// depois de excluir um usuário pelo sistema.
//
// Ações aceitas (POST, JSON no corpo):
//   criar   {login, senha, church_id}  -> {auth_id}
//   excluir {auth_id}                  -> {ok:true}
//   senha   {auth_id, senha}           -> {ok:true, email}   (também alinha o e-mail ao apelido)
//   renomear {auth_id, login}          -> {ok:true, email}
//
// Segurança: só atende quem tem sessão válida E cadastro em public.users
// com nível admin_dist ou admin_local (Admin Local só na própria igreja).
//
// Publicar (uma vez):
//   supabase functions deploy criar-usuario --project-ref mjnwhohloafxfdsbltbl
// ==========================================================================
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const EMAIL_DOM = "@escalas.distrital.app";   // e-mail sintético (mesmo do index.html)

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status, headers: { ...CORS, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const admin = createSvc();
    if (!admin) return json({ erro: "SUPABASE_SERVICE_ROLE_KEY não configurada" }, 500);

    // ---- quem chamou? (o supabase-js manda o token do usuário no cabeçalho) ----
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: ud, error: ue } = await admin.auth.getUser(tok);
    if (ue || !ud || !ud.user) return json({ erro: "sessão inválida" }, 401);

    // ---- perfil do chamador (nível/igreja) ----
    const { data: perfil } = await admin
      .from("users").select("nivel,church_id").eq("auth_id", ud.user.id).maybeSingle();
    const nivel = perfil && perfil.nivel;
    if (nivel !== "admin_dist" && nivel !== "admin_local")
      return json({ erro: "somente administradores criam ou excluem usuários" }, 403);

    const b = await req.json().catch(() => ({}));
    const acao = String(b.acao || "");

    // ---- cria ----
    if (acao === "criar") {
      const login = String(b.login || "").trim().toLowerCase();
      const senha = String(b.senha || "");
      const igreja = b.church_id || null;
      if (!login || !/^[a-z0-9._-]+$/.test(login))
        return json({ erro: "login inválido (use só letras, números, . _ -)" }, 400);
      if (senha.length < 6) return json({ erro: "a senha precisa de pelo menos 6 caracteres" }, 400);
      if (nivel === "admin_local" && String(perfil.church_id) !== String(igreja))
        return json({ erro: "Admin Local cadastra usuários só na própria igreja" }, 403);
      const email = login + EMAIL_DOM;
      const { data: nu, error } = await admin.auth.admin.createUser({
        email, password: senha, email_confirm: true,   // já entra confirmado
      });
      // "already registered": existe uma conta Auth p/ este login. Se NÃO tem
      // linha em public.users é um ÓRFÃO (tentativa anterior criou o acesso e a
      // gravação do cadastro falhou) -> reaproveita: troca a senha e devolve o
      // auth_id, senão toda retentativa falharia pra sempre.
      if (error && /already|registered/i.test(String(error.message || ""))) {
        const achado = await acharAuthPorEmail(admin, email);
        if (achado) {
          const { data: row } = await admin.from("users")
            .select("id").eq("auth_id", achado.id).maybeSingle();
          if (!row) {
            const { error: ue } = await admin.auth.admin.updateUserById(achado.id, { password: senha });
            if (ue) return json({ erro: "a conta órfã existe, mas não deu para redefinir a senha: " + ue.message }, 400);
            return json({ auth_id: achado.id, reativada: true });
          }
        }
        return json({ erro: "esse login já tem uma conta — use outro apelido ou redefina a senha dele pela linha 🔑 Senha" }, 400);
      }
      if (error) return json({ erro: "não deu para criar a conta: " + error.message }, 400);
      return json({ auth_id: nu.user.id });
    }

    // ---- exclui (cadastro + conta Auth) ----
    if (acao === "excluir") {
      const authId = String(b.auth_id || "");
      if (!authId) return json({ erro: "auth_id ausente" }, 400);
      if (nivel === "admin_local") {
        const { data: alvo } = await admin.from("users")
          .select("church_id").eq("auth_id", authId).maybeSingle();
        if (!alvo || String(alvo.church_id) !== String(perfil.church_id))
          return json({ erro: "Admin Local exclui usuários só da própria igreja" }, 403);
      }
      const { error } = await admin.auth.admin.deleteUser(authId);
      if (error) return json({ erro: "não deu para apagar a conta de acesso: " + error.message }, 400);
      return json({ ok: true });
    }

    // ---- redefini senha (para a v2 de "🔑 Minha senha") ----
    if (acao === "senha") {
      const authId = String(b.auth_id || "");
      const senha = String(b.senha || "");
      if (!authId || senha.length < 6)
        return json({ erro: "informe o usuário e uma senha de pelo menos 6 caracteres" }, 400);
      const { data: alvo } = await admin.from("users")
        .select("church_id,login").eq("auth_id", authId).maybeSingle();
      if (!alvo) return json({ erro: "cadastro não encontrado para essa conta de acesso" }, 404);
      if (nivel === "admin_local" && String(alvo.church_id) !== String(perfil.church_id))
        return json({ erro: "Admin Local redefine senha só na própria igreja" }, 403);

      // O login digita `login@EMAIL_DOM`. Se a conta Auth estiver com OUTRO e-mail
      // (apelido renomeado pela ✏️ ou conta criada fora do sistema), a troca de
      // senha valeria para o e-mail errado e o usuário NÃO entraria — por isso
      // alinha o e-mail da conta com o apelido ANTES de trocar a senha.
      const email = String(alvo.login || "").trim().toLowerCase() + EMAIL_DOM;
      const fin = await alinharEmail(admin, authId, email);
      if (fin.erro) return json({ erro: fin.erro }, 400);
      const { error } = await admin.auth.admin
        .updateUserById(fin.auth_id, { password: senha, email_confirm: true });
      if (error) return json({ erro: "não deu para trocar a senha: " + error.message }, 400);
      return json({ ok: true, email, email_alterado: !!fin.alterado });
    }

    // ---- renomeia o apelido e o e-mail de acesso junto (evita login quebrado) ----
    if (acao === "renomear") {
      const authId = String(b.auth_id || "");
      const login = String(b.login || "").trim().toLowerCase();
      if (!authId || !/^[a-z0-9._-]+$/.test(login))
        return json({ erro: "login inválido (use só letras, números, . _ -)" }, 400);
      if (nivel === "admin_local") {
        const { data: alvo } = await admin.from("users")
          .select("church_id").eq("auth_id", authId).maybeSingle();
        if (!alvo || String(alvo.church_id) !== String(perfil.church_id))
          return json({ erro: "Admin Local renomeia acesso só na própria igreja" }, 403);
      }
      const email = login + EMAIL_DOM;
      const fin = await alinharEmail(admin, authId, email);
      if (fin.erro) return json({ erro: fin.erro }, 400);
      return json({ ok: true, email, auth_id: fin.auth_id, email_alterado: !!fin.alterado });
    }

    return json({ erro: "ação desconhecida: " + acao }, 400);
  } catch (e) {
    return json({ erro: (e && e.message) || "erro na função" }, 500);
  }
});

// cliente Supabase com a chave de serviço (injetada automaticamente no deploy)
function createSvc() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

// acha a conta Auth por e-mail (o Admin API não tem busca direta por e-mail)
async function acharAuthPorEmail(admin, email) {
  try {
    const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error || !data || !data.users) return null;
    return data.users.find(u => String(u.email || "").toLowerCase() === email) || null;
  } catch (_) {
    return null;
  }
}

// Faz a conta da LINHA (authId) responder pelo e-mail `email` = apelido + domínio,
// que é o que a tela de login monta. Três casos:
//   1) conta já está com o e-mail certo -> devolve o mesmo id (nada muda);
//   2) o e-mail do login está com OUTRA conta e essa outra conta NÃO tem linha
//      em users (órfã, de uma tentativa que falhou) -> reaproveita a órfã: a linha
//      passa a apontar para ela e a senha vale para o login de verdade;
//   3) o e-mail do login é de outra conta COM cadastro -> conflito de apelido,
//      avisa (não mexe em nada, para não quebrar o usuário do outro cadastro).
async function alinharEmail(admin, authId, email) {
  try {
    const { data: au } = await admin.auth.admin.getUserById(authId);
    const atual = String((au && au.user && au.user.email) || "").toLowerCase();
    if (atual === email) return { auth_id: authId, alterado: false };

    const outra = await acharAuthPorEmail(admin, email);
    if (outra && outra.id !== authId) {
      const { data: usada } = await admin.from("users")
        .select("id,login").eq("auth_id", outra.id).maybeSingle();
      if (usada)
        return { erro: "o apelido '" + String(usada.login || email) + "' já tem outra conta de acesso — este cadastro aponta para uma conta diferente. Corrija pelo Gerenciar usuários antes de trocar a senha." };
      // órfã dona do e-mail do login: a linha passa a apontar para ela
      const { error: up } = await admin.from("users")
        .update({ auth_id: outra.id }).eq("auth_id", authId);
      if (up) return { erro: "não deu para vincular o cadastro à conta de acesso: " + up.message };
      return { auth_id: outra.id, alterado: true };
    }

    const { error } = await admin.auth.admin.updateUserById(authId, { email, email_confirm: true });
    if (error) return { erro: "não deu para corrigir o e-mail de acesso: " + error.message };
    return { auth_id: authId, alterado: true };
  } catch (e) {
    return { erro: (e && e.message) || "erro ao conferir o e-mail de acesso" };
  }
}
