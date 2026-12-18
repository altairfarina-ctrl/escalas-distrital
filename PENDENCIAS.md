# Pendências

> Itens combinados e **ainda não implementados**. Ao concluir, mover para "Concluídas".
> (As linhas citadas são as de 17/10/2026 e podem ter deslocado com as edições.)

---

## 0. Programação datada + Escalas do dia — **IMPLEMENTADA, AGUARDANDO APROVAÇÃO (não publicar)**

**Registrado em:** 17/12/2026 · **Status:** pronto na branch `feat/prog-data-escala` (main intacta) — **visualizar e aprovar antes de publicar** (sem `git push` / deploy no Vercel sem o aval).

- **O que foi pedido e feito:** unir "Escalas" e "Programação" — escolher uma **data** na barra da Programação, ver o modelo do **dia da semana** correspondente (ou copiar um modelo / criar do zero) e a coluna **Responsável** preenchida com **as escalas daquele dia**, ao vivo (mudou a escala → a programação muda sozinha), com coluna **Observação**, edição inline só da cópia da data (opção "a" decidida pelo usuário), impressão/PDF completos e o botão **🔗 Vincular** na barra (ao lado de "Nova programação") que abre os parâmetros **de todos os modelos de uma vez** (quarta, domingo, sábado) — parametrizou o modelo, escolhe o dia e **tudo se lista sozinho**; **o que não for vinculado fica editável na mão** (clique → escala do dia ou nome digitado). Refinos do mesmo lote: **chips com várias agendas** por atividade (Responsável soma todas) e **gravação automática**; em **"ver todas"** os vínculos continuam aparecendo (a cópia usa a própria data; o modelo mostra a agenda vinculada ou usa hoje se for o dia dele); célula editada **sem fundo branco** (transparente, vale em qualquer tema); botão de **tema (Automático/Escuro/Claro)** no menu de cima, disponível em **qualquer aba**; e **permissões por teste**: só **Admin Distrital** e **Admin Local** editam/vinculam programação — o Local só na igreja dele, o Distrital em todas.
- **Refinos do mesmo lote (17/12, 2º pedido):** **"← Voltar"** no lugar de "✕ dia" na barra; **escolher o dia já cria sozinho a cópia datada** de cada modelo do dia da semana (a programação abre com os vínculos 🔗 prontos para editar – o modelo não muda); **selos definindo quem é MODELO**: `🔗 modelo` (azul) nos cards e nas abas do Vincular, `↳ cópia`/`🗓 dia específico` (neutro) nas cópias; e o modal **🔗 Vincular** reformulado – **um modelo por vez em abas**, cada **atividade em acordeão** (uma linha aberta por vez) com o resumo das agendas marcadas ao lado, **linha sem vínculo fica neutra** (transparente/pontilhada) e **vinculada destaca em azul**, atualizando na hora a cada marcação.
- **Sem mudança de banco:** tudo em `programs.dados` jsonb (campos novos `data`/`orig`/`dia`/`refs`/`o`/`vinc`) — reversível só pela branch.
- **Testes:** suíte completa verde (**38 suítes / 1286 asserções / 0 FAIL**; `test_pgdata_body.js` com **131** – inclui abas, acordeão, selos, "← Voltar" e a cópia automática do dia).
- **Para avaliar:** `git checkout feat/prog-data-escala` → abrir o app → aba **Programação** → escolher uma data (ex.: 13/01) → a **cópia do dia já nasce sozinha** e editável → clicar em Responsável / abrir **🔗 Vincular** (abas por modelo) → imprimir. Se **não gostar**: `git checkout main` e nada muda.

## 1. Excluir escala e manter a digitação anterior — **RESOLVIDA (sem pendência)**

**Registrado em:** 18/10/2026 · **Encerrado:** 18/10/2026

- Relato original: "se excluir uma escala está sumindo os lançamentos para tal
  escala; precisaria manter a digitação feita anteriormente à exclusão".
- **Resposta do usuário (18/10):** *"nada de pendência, pois agora, ao excluir uma
  agenda, vão 3 opções: mover, ir para Inativa ou excluir escalas"* — ou seja, a
  dúvida de "o que some" ficou sem objeto: a exclusão deixou de ser em cascata
  silenciosa. Ver "Excluir agenda: 3 destinos para as escalas" na seção
  Concluídas: **🗄 Guardar na Inativa** (padrão), **↔ Mover para outra agenda**
  e **🗑 Excluir as escalas** (com confirmação) — a agenda só é excluída depois
  da escolha e, sem escalas, exclui direto.

## 1. Usuário não entra com a senha nova depois do 🔑 Redefinir senha — **CONCLUÍDA**

**Registrado em:** 07/12/2026 · **Concluído e publicado:** 07/12/2026

- **Relato:** a senha do usuário `local` (Admin_Local) foi trocada para `local1809`
  pelo 🔑 da linha do usuário; o app confirmou *"Senha de @local alterada ✔"*, mas o
  login com **`local` + `local1809`** respondia *"Usuário ou senha incorretos."*.
- **Confirmado no banco (07/12):** a linha do `local` aponta para a conta
  `alvacir@escalas.distrital.app` (`auth_id` `bbc645c5-d893-4c91-b94e-c811b65e6cb5`),
  ou seja, o apelido foi renomeado de `alvacir` para `local` **sem acompanhar o
  e-mail de acesso** — `admin`, `distrital` e `keven` têm e-mail batendo, só o
  `local` ficou divergente.
- **Por que:** a tela de login monta o e-mail `login@escalas.distrital.app` e manda
  `signInWithPassword` para ele; a troca de senha mexe na conta apontada por
  `public.users.auth_id`. Quando esses dois **não são a mesma conta** — apelido
  renomeado pela ✏️ Alterar (mudava só o cadastro, o e-mail de acesso ficava para
  trás) ou conta criada fora do sistema — a senha nova é gravada **na conta errada**
  e o e-mail que o login digita continua com a senha de antes (ou sem conta nenhuma).
- **Corrigido no código:**
  - **Edge Function, ação `senha`:** antes de trocar a senha, lê o `login` da linha
    e **alinha o e-mail da conta Auth** para `login@escalas.distrital.app`
    (`alinharEmail()`): se o e-mail do login já pertence a **outra conta órfã** (sem
    cadastro), a linha passa a apontar para ela; se pertence a outra conta **com
    cadastro**, avisa conflito e não mexe em nada. Agora devolve `email` e
    `email_alterado`.
  - **Edge Function, ação nova `renomear {auth_id, login}`:** troca o e-mail de
    acesso junto com o apelido (mesma trava de igreja das demais ações).
  - **`index.html`:** `saveUser`, ao renomear um usuário, chama `renomear` (se
    falhar, **devolve o apelido** para o login não ficar quebrado); `confirmaSenha`
    mostra o e-mail certo quando o servidor precisou alinhar e recarrega a lista.
- **Como foi concluído (07/12):**
  - função publicada **pelo painel** (Edge Functions → `criar-usuario` → aba *Code* →
    colar o arquivo → *Deploy updates*) — o CLI não está instalado nesta máquina;
    depois **Ctrl+F5** no `index.html`;
  - para destravar na hora, o cadastro divergente foi **devolvido para `alvacir`**
    (linha renomeada de volta) e o **`local` foi cadastrado do zero**, nascendo com
    a conta certa `local@escalas.distrital.app`;
  - 🔑 Senha regravou a senha conhecida (`local1809`) e **o login do `local`
    entrou** — confirmado pelo usuário.
  - **Arquivo publicado:** `supabase/functions/criar-usuario/index.ts`.
- **Para conferir a causa no banco** (SQL Editor do Supabase):

  ```sql
  select p.login, p.login||'@escalas.distrital.app' as login_esperado,
         u.email as conta_email, p.nivel, p.ativo,
         u.email_confirmed_at is not null as confirmado
  from public.users p left join auth.users u on u.id = p.auth_id
  order by p.login;
  ```

  Se `conta_email` não bater com `login_esperado`, é o caso acima. Se bater, o
  problema é do lado da digitação (apelido digitado errado ou senha antiga
  preenchida pelo navegador).

---

## Concluídas

### Item 9 — 📱 Abas duplicadas no celular + "vai pro login"

**Registrado em:** 15/10/2026 · **Concluído:** 12/12/2026

- **Relato:** no celular em horizontal o navegador mostrava várias abas, todas intituladas
  "AGENDA…", e **clicar numa delas levava à tela de login**.
- **Causa:** o app não cria aba sozinha (só `verPdf()` e o link externo abriam aba) — as abas
  repetidas são do próprio navegador; o login cru aparecia porque `sbBoot()` abria o formulário
  sem dizer por quê quando a sessão não restaurava.
- **Feito em 12/12** (detalhes no `PROJETO.md` §7, item 9):
  - **`sbBoot()` endurecido:** marca `escalaJaEntrou` no `localStorage`
    (`marcaLogado()`/`logadoAqui()`/`esqueceLogado()`) → sem sessão **com a marca** aparece
    **"Sessão expirada – entre de novo."**; sem marca, login limpo. `getSession()` passa a
    tratar `r.error` com re-tentativa na rede.
  - **`document.title` por igreja** (`sbTitulo()`): "AGENDA DISTRITAL · <igreja> – Distrito
    Ivailândia – ANP" e "· entrar" na tela de login — abas deixam de ser todas iguais.
  - **`verPdf()` embutido:** o anexo abre num **modal com iframe** (`#pdfOvl`) dentro do app,
    com 📥 Baixar / ↗ Abrir em outra aba (fallback) / ✕ Fechar; ESC fecha também.
  - **Botão ⛶ Tela cheia** na topbar: Fullscreen API esconde a barra do navegador no celular
    em horizontal; some se o navegador não tem a API.
- **Testes:** `test_aba_body.js` (**26**) + `cloud_aba_body.js` (**12**) + `test_oficial_body.js`
  59 → **65**. **Suíte: 37 suítes / 1150 asserções, zerada de falhas.**
- **Falta:** confirmar em aparelho real o passo (a) do item 9.

### 0. Erro "Edge Function returned a non-2xx status code" ao cadastrar usuário

**Registrado em:** 28/10/2026 · **Concluído:** 28/10/2026

- **Relato:** ao cadastrar **Antonio** (`@antonio`, Membro/Líder, IASD Jardim Kakimori),
  o aviso mostrado era só *"⚠️ Não deu para criar o acesso de @antonio: Edge
  Function returned a non-2xx status code"* — o texto real do servidor nunca aparecia.
- **Causa 1 (mensagem engolida):** o `functions.invoke()` do supabase-js, em status
  != 2xx, devolve `data:null` e joga o `Response` cru em `error.context` (também em
  `response`) **sem ler o corpo**. O `sbFn()` lia só `r.data.erro` — sempre `null` —
  e caía no `error.message` fixo da biblioteca. **A Edge Function já respondia com a
  causa certa** (400/401/403…); o app descartava. Corrigido em `sbFn()`: lê
  `error.context`/`response` (com `clone()`), faz o parse do JSON ou do texto cru,
  prefere `erro`/`message`/`code` e devolve também o `status`; o `console.log`
  registra `criar-usuario HTTP <status> <mensagem>`.
- **Causa 2 (possível laço infinito):** se uma tentativa anterior criou a conta no
  Auth e a gravação em `public.users` falhou, o login ficava **órfão** e toda
  retentativa recebia *"esse login já tem uma conta"* para sempre. A função agora,
  ao detectar `already registered`, procura a conta por e-mail (`acharAuthPorEmail`,
  via `listUsers`), confere que **não** há linha em `users` e, sendo órfã,
  **reativa**: troca a senha e devolve o `auth_id` (`reativada:true`). Com linha em
  `users` (login legítimo em outra igreja), o aviso manda usar outro apelido ou a
  linha 🔑 Senha.
- **Testes:** `test_edgefn_body.js` 18 → **22 asserções** (403 com corpo JSON, 400
  com corpo texto cru, 500 sem corpo caindo na mensagem do cliente).
  Suíte: **35 suítes / 1106 ok / 0 FAIL**.
- **Bônus (falha de data na suíte):** `test_az_body` quebrava fora de outubro —
  ancorava a data `2026-10-14` sem fixar o mês da grade, que segue o mês corrente
  (em novembro a célula não existe). O teste agora fixa `S.y/S.m` em outubro/2026
  durante a asserção e devolve o mês ao final.
- **⚠️ Ainda falta publicar:** o `index.html` vale recarregar; a Edge Function
  **precisa de re-deploy** (`supabase functions deploy criar-usuario --project-ref
  mjnwhohloafxfdsbltbl` ou colando o arquivo no painel) para valer a reativação.

### 1. Admin Local: não cadastrar administradores nem usuários de outra igreja

**Registrado em:** 17/10/2026 · **Concluído:** 18/10/2026 · **Commit:** `fd3e740`

- Bloqueio **dos dois níveis**: `saveUser()` não cria `admin_dist` nem `admin_local`
  (só `visitante`/`membro`); validação também na interface (`fillNivel()` + `ig.disabled`).
- Reforço no banco: `supabase_trava_nivel.sql` (trigger impede o admin_local de
  gravar nível acima do dele).
- `admin_local` não rebaixa nem exclui administradores (`delUser`/`canManageUser`).
- Backend `criar-usuario` já validava a igreja; `nivel` passou a ser validado no banco.

### 2. Zoom na grade da agenda no celular

**Registrado em:** 17/10/2026 · **Concluído:** 18/10/2026 · **Commit:** `89abc8c`

- Implementado pelo caminho **robusto**: largura da coluna `--diaW` (base 108px,
  pensado no iPhone/Safari, onde `zoom:` CSS não funciona).
- `zoomctl` (− % ＋) desescondido no mobile; impressão não herda o zoom.

### 2b. Zoom no celular: colunas não encolhiam junto com o cabeçalho

**Registrado em:** 12/12/2026 · **Concluído:** 12/12/2026

- **Relato (print de 12/12):** "quando diminui o zoom no celular, não está
  diminuindo o zoom das colunas todas, está diminuindo somente do cabeçalho
  domingo, segunda, terça etc".
- **Causa:** no celular o zoom mexe em `--diaW` (a coluna do dia), que vira
  `min-width:calc(var(--diaW)*7)` em `.wdays` **e** `.grid`. Só que o
  cabeçalho `.wdays div` tem `overflow:hidden` (o tamanho mínimo automático do
  track zera → encolhe), enquanto a `.cell` **não** tinha `min-width:0`: o track
  `1.32fr/.92fr` travava no conteúdo mínimo (número do dia `05.dez` + pills de
  texto sem quebra) e a grade continuava larga — cabeçalho e colunas fora de
  alinhamento.
- **Correção (CSS só, 3 regras):**
  - `.cell{min-width:0;overflow:hidden;container-type:inline-size}` — a
    coluna encolhe junto com o zoom e nada vaza para a célula vizinha;
  - `@container (max-width:85px){.dnum .mes{display:none}}` — em coluna
    estreita (zoom <100%) some o sufixo `.dez` e o número do dia cabe inteiro;
  - `.wdays div{min-width:0;text-overflow:ellipsis}` — o cabeçalho corta com
    reticências ("QUINT…") em vez de corte seco.
- **Testes:** `test_zoom_body.js` 13 → **18 asserções** (confere o CSS das
  três regras); `node --check` OK; **suíte 37 suítes / 1155 asserções, 0 FAIL**.

### 3. Celular: AGENDA PASTORAL e AGENDA ASSOCIAÇÃO lado a lado

**Registrado em:** 17/10/2026 · **Concluído:** 18/10/2026 · **Commit:** `d797e47`

- Cada grupo embrulhado num wrapper `.gblk` gerado pelo `renderSide()`.
- Desktop: `.gblk{display:contents}` — layout idêntico ao de antes.
- Celular: `.gblk` vira bloco de verdade (`display:grid`), Pastoral e Associação
  em colunas 1 e 2; Filtro Escalas continua atravessando (`grid-column:1/-1`).

### 4. Excluir usuário não pode apagar as escalas que ele lançou

**Registrado em:** 18/10/2026 · **Concluído:** 18/10/2026 · **Commit:** `4588a05`

- Teste de regressão garantindo que `delUser()` não remove nenhuma escala
  (protótipo) e que o banco usa `on delete set null` em `events.created_by`.
- **`autorNome`**: a escala guarda o nome do autor; a nuvem usa
  `autor=(id&&alvo&&alvo.an)?alvo.an:quemLancou()` com leitura em fallback caso a
  coluna não exista — o nome sobrevive à exclusão do usuário.

### 5. Destacar com cor diferente a última agenda clicada na lateral

**Registrado em:** 18/10/2026 · **Concluído:** 18/10/2026 · **Commit:** `bf4d605`

- Destaque na **última agenda clicada** (marcar **ou** desmarcar), **azul fixo**
  (`rgba(47,140,255)` = #2F8CFF), classe `.last` em `agRow(d)`.
- Vale só na sessão (`S.lastDep`); impressão não leva o destaque.

### Programação: igreja sem linha nasce semeada na nuvem (pedida em conversa)

**Concluído:** 18/10/2026 · **Commit:** `d887e0f`

- `pgRows()` semeia igreja sem programação **sem gravar**; no Supabase o banco só
  recebe a linha no **1º edit** (`sbPgPush`); linha `[]` do banco não ressuscita a semente.

### Importador de PDF da Lista de Oficiais (pedido em conversa)

**Concluído:** 18/10/2026 · **Commit:** `ad35b68`

- Botão **📄 Importar do PDF** no módulo Lista de Oficiais (admin), escondido pelo `renderOf()`.
- `pdf.js` 3.11.174 carregado **só na 1ª vez** via cdnjs (`pdfJs()`), com `window.pdfjsLib`
  já presente (offline/teste) usado direto.
- `pdfLinhas(pags)` monta as linhas puramente: âncoras de coluna detectadas pela linha de
  cabeçalho (fallback em frações da largura), remenda de fragmentos cortados
  (`cortouPalavra`), quebras de departamento/responsável, dedup, sem a coluna Contatos;
  cargos em inglês traduzidos (`CARGOS_PT`, mesma tradução da semente de 06/10).
- Validações: só PDF, máximo 2 MB, permissão `canAdmin()`; `confirm` substitui a lista;
  grava `OFPSTORE` **e** `OFPDF` (anexo em `data:application/pdf;base64,`), `saveOf/savePdf/
  renderOf/sbOfPush`.
- Validado contra o **pdf.js real + `oficiais2026.pdf`**: 73 linhas / 19 departamentos
  idênticos ao `oficiais.json`.

### Ordem alfabética nos 3 grupos do filtro lateral (pedido em conversa)

**Concluído:** 18/10/2026 · **Commit:** `46c4c5e`

- Filtro Escalas, Agenda Pastoral e Agenda Associação — e os grupos dos módulos
  Pastoral/Associação — ordenados por nome (`localeCompare` pt-BR, `sensitivity:'base'`),
  sem alterar a ordem do array `DEPTS` (só visual).

### Ditado por voz na escala (aprovado pelo usuário em 18/10)

**Concluído:** 18/10/2026 · **Commit:** `c6b7afa`

- Botão **🎤 Falar** no modal da escala, só em edição e em navegador com Web Speech API
  (Chrome/Edge/Safari; some no Firefox). Texto parcial visível em tempo real.
- Comandos falados: **"concluir"/"salvar"/"registrar"** salvam e fecham; **"cancelar"**
  fecha sem salvar; **"apagar"** limpa o texto e segue ouvindo. Pontuação por voz:
  "vírgula" → `,`, "ponto" no fim → `.`.
- Escuta contínua em pt-BR com reinício automático (`onend`), aviso quando o microfone
  está bloqueado; fechar o modal (✕/ESC) ou abrir outro campo para a escuta.
- Teste `test_fala_body.js` (75 asserções, `SpeechRecognition` falso) — suíte total
  **34 suítes / 1077 asserções** zerada de falhas.

### Voz nos 3 campos da escala + aviso de permissão — **REVERTIDO EM 18/10** (só o fix do salvamento sem `autor_nome` continua)

**Concluído:** 18/10/2026 · *(pedido em conversa)*

- **3 campos por voz:** os resultados finais passam por `falaCampos()`, que separa
  **Data** (`19/10`, `19/10/2027`, `7 de outubro [de 2026]`, com validação de data real),
  **Agenda** (só com a palavra "agenda" antes do nome — `agenda recepção`, `agenda da
  limpeza`; sem acento/caixa; nome no meio do texto não vira agenda) e o **Texto** restante.
  Ex.: ditado "19/10 agenda recepção é Altair Farina" → Data + Agenda + "é Altair Farina".
- **Permissão:** se a agenda dita existe mas o usuário não pode editá-la, o campo **não
  muda** e aparece "🎤 Você não tem permissão para alterar a agenda X"; o resto do dito
  segue como texto.
- **Fix (erro reportado pelo usuário):** "Could not find the 'autor_nome' column of
  'events' in the schema cache" **não é falta de publicação** — a coluna não existe no
  banco. `salvarEv()` agora tenta com `autor_nome` e, se o banco recusar, grava **sem** a
  coluna (flag `SB_AUTOR_AUSENTE`), sem perder a escala, e o toast final lembra a rodar
  `supabase_autor_nome.sql`. O `select` de carga já tinha o mesmo fallback.
- Testes: `test_fala_body.js` (75) + `cloud_autor_body.js` (21, inclui o insert/update sem
  a coluna) — suíte **34 suítes / 1077 asserções** zerada de falhas.

### Voz v3: "salvar" em qualquer ponto e "concluir" excluída — agenda em fins separados **REVERTIDO EM 18/10**

**Concluído:** 18/10/2026 · *(pedido em conversa)*

- **"concluir" sai do vocabulário** (pedido do usuário): some do texto e não dispara
  mais nada; o comando de gravar é **"salvar"/"salve"/"registrar"/"finalizar"**.
- **Comando em qualquer ponto do dito:** `falaAcao()` reconhece "salvar" mesmo junto
  com a data ("25/10 salvar" → aplica a Data e grava no mesmo golpe) e remove a
  palavra do texto — "salvar"/"concluir" não poluem mais o campo da escala.
- **Agenda em fins separados:** o navegador entra "agenda" e "diaconato Reunião…" em
  resultados finais separados (por isso "agenda diaconato" não trocava); `FALA_RE_PEND`
  segura o dito que termina em "agenda" [artigo] e junta com o próximo final.
- Dica da linha do microfone e o rótulo do botão agora falam **"salvar"**.
- Teste `test_fala_body.js` (**106 asserções**) — suíte **34 suítes / 1077 asserções**
  zerada de falhas.

### Voz v4 + nova escala em branco — separar data/agenda por voz **REVERTIDO EM 18/10**

**Concluído:** 18/10/2026 · *(pedido em conversa)*

- ~~**Nova escala nasce em branco:** data, agenda (opção "— escolher agenda —") e
  texto vazios; o título fica só "Nova escala" e a faixa "a escala vai para…" aparece
  só quando uma agenda é escolhida.~~ — **substituído no mesmo 18/10 (2º pedido):**
  a nova escala volta a **subir preenchida** (data do dia + agenda do filtro) e só o
  texto nasce em branco (ver seção do revert).
- **Nome da agenda dito sem a palavra "agenda":** `falaAgenda()` casa o dito que é
  exatamente o nome (`pregadores`, `Limpeza.`) e, com **data no dito**, o nome logo
  no início do resto também vira agenda (`falaAgendaInicio()`): "24/10 pregadores
  Altair" → **Pregadores** + texto "Altair". Sem data, "Louvor – Celebração 1"
  segue sendo texto.
- **Fix (relato do usuário):** "24/10 pregadores salvar" **não salvava na agenda
  Pregadores** — além da regra acima, o texto processado agora chega ao campo
  **antes** de `salvarEv()` (flag `posSalvar`), senão o dito de ponta a ponta se
  perdia e o salvamento falhava com "Digite o texto da escala".
- **Salvar por etapas (fala → 💾 → fala → 💾):** `salvarEv()` aceita texto em branco
  (toast lembra "texto ainda em branco"; a pill da célula mostra "(sem texto)") e,
  sem agenda escolhida, grava na agenda editável padrão **avisando** no toast.
- **Permissão no salvamento:** `salvarEv()` continua barrando agenda que o usuário
  não edita (além do aviso na hora da fala).
- Teste `test_fala_body.js` (**106**) + `test_lider_body.js` (54 → 56) — suíte
  **34 suítes / 1077 asserções** zerada de falhas.

### Ordem alfabética em todas as listas — "as demais igrejas estão com as escalas fora de ordem"

**Registrado em:** 18/10/2026 · **Concluído:** 18/10/2026

- **Causa achada:** no carregamento da nuvem as agendas vêm **por igreja na ordem
  do banco** (`DEPTSTORE[c]=(propias[c]||[]).concat(comp)`, `order('ordem')`) — só
  o filtro lateral era que ordenava (commit `46c4c5e`), por isso cada igreja
  mostrava as escalas em uma ordem diferente.
- **Solução (ordem visual, sem mexer nos arrays de dados):** helpers globais
  `azNomes` (agendas) e `azIgreja` (igrejas), usados em **todas** as listas:
  - **escalas (pills) de cada dia** no calendário — antes ordenadas pela posição
    de `DEPTS.findIndex`; agora pelo nome da agenda + texto;
  - **select de Agenda do modal** de escala;
  - **Gerenciar agendas**;
  - **igrejas do seletor ⛪** (`renderChurches`) e do cadastro de usuários
    (`fillIgrejas`) — igreja nova entra no fim do array e aparece ordenada.
- **Filtro lido de cima a baixo (pedido na sequência, mesma data):** as 2 colunas do
  filtro passaram a **encher de cima a baixo** (CSS `columns:2`, `break-inside:avoid`
  nos itens e `break-after:avoid-column` nos títulos) — a lista alfabética continua
  da coluna esquerda para a direita, sem "pular" de coluna a cada linha. O título do grupo ficou com
  `column-span:all` — ocupa a largura toda e as colunas começam embaixo dele.
- **Pastoral e Associação continuam embaixo:** os grupos `.gpast`/`.gassoc` ganharam
  `column-span:all` (exceto o grupo único `sog` dos módulos Pastoral/Associação) —
  atravessam as 2 colunas e ficam abaixo do Filtro Escalas, como antes.
- Teste `test_az_body.js` (17 → **22 asserções**) embaralhando `DEPTS` de propósito
  (emula o Supabase fora de ordem) e conferindo as 4 listas, e `test_gblk_body.js`
  com o CSS das 2 colunas — suíte **34 suítes / 1077 asserções** zerada de falhas.

### Travas no Gerenciar agendas: nome único + sigla obrigatória

**Registrado em:** 18/10/2026 · **Concluído:** 18/10/2026

- **Nome idêntico bloqueado:** `depName()` compara com as outras agendas (sem
  acento, sem maiúscula) — o caso "ASA" duplicado da imagem não se repete; aviso
  "Já existe a agenda …" e o nome antigo é mantido.
- **Sigla obrigatória:** `depSigla()` não aceita vazio, a linha sem sigla fica com
  borda vermelha e placeholder "SIGLA OBRIGATÓRIA", o **Concluir** só fecha com
  todas as siglas em dia (lista o que falta) e a criação lembra do cadastro.
- Teste novo `test_depvalid_body.js` (**50 asserções**) — suíte
  **34 suítes / 1077 asserções** zerada de falhas.

### Excluir agenda: 3 destinos para as escalas (Inativa / outra agenda / excluir)

**Registrado em:** 18/10/2026 · **Concluído:** 18/10/2026

- **Modal com as 3 opções:** 🗄 **Guardar na Inativa** (padrão — as escalas ficam
  salvas fora de todas as listas), ↔ **Mover para outra agenda** (seletor) e
  🗑 **Excluir as escalas** (borda vermelha + confirmação). A agenda só é
  excluída depois da escolha; sem escalas, exclui direto.
- **Inativa:** agenda fictícia criada/localizada por `depInativa()` com
  `ativa:false` — o banco só devolve agendas ativas, então ela nunca aparece
  em lista nenhuma (lateral, Gerenciar, modal e impressão); offline usa o id
  fixo `inativa`. As escalas guardadas continuam intactas e invisíveis.
- **Testes:** `test_depvalid_body.js` (seções 6–9, **38 asserções**),
  `test_assoc_body.js` (**64**) e `cloud_etapa3_body.js` (+6) — suíte
  **34 suítes / 1077 asserções** zerada de falhas.

### Agenda nova: mini-cadastro com nome + sigla e na última linha até o Concluir

**Registrado em:** 18/10/2026 · **Concluído:** 18/10/2026

- **Bloqueio:** ＋ Agenda / ＋ Pastor / ＋ Associação abrem o cadastro `nadOvl` — a
  agenda só é criada com NOME + SIGLA (travas de nome único e sigla vazia);
  acabou a "Nova agenda" gravada sem sigla no banco.
- **Ordem:** a agenda nova fica na **última linha** (`DEPNOVAS`) e só entra na
  ordem alfabética depois do **Concluir** (`fechaDeps()`).
- Testes `test_depvalid_body.js` (seções 10–11, **50 asserções**) e
  `cloud_etapa3_body.js` (+2) — suíte **34 suítes / 1077 asserções** zerada.


### Revert da voz: a fala escreve SÓ o TEXTO — e a nova escala volta a subir PREENCHIDA — pedidos em 18/10

**Registrado em:** 18/10/2026 · **Concluído:** 18/10/2026

- *Pedido do usuário:* "a nova agenda com a fala funcionou só a data e pulou para o
  texto — prefiro reverter como estava antes: somente o texto, para não precisar
  digitar; a data e a escolha da agenda ficam **manuais** como antes".
- **Como ficou:** o 🎤 **Falar** escreve **apenas o campo Texto** (comandos
  "salvar"/"cancelar"/"apagar", pontuação, parcial/final e reinício automático
  continuam). **Data** (`#evDate`) e **Agenda** (`#evDep`) **não são mais tocadas
  pela voz** — quem preenche ou escolhe é o usuário.
- **Saiu do código:** `falaCampos()`, `falaData()`, `falaAgenda()`,
  `falaAgendaInicio()`, `falaPadroes()`, `falaClasse()`, `FALA_RE_DATA_NUM/EXT`,
  `FALA_RE_PEND` (fim em "agenda" esperando o próximo resultado) e os avisos
  "Data da escala: …"/"Agenda: X". `falaNorm()` continua (travas de nome único).
- **Vale para a v3/v4:** "25/10 salvar" agora grava com o **texto** "25/10" (sem trocar
  a data) e "24/10 pregadores Altair salvar" grava o texto inteiro, com data e agenda
  escolhidas na mão. Continuam valendo: fix do texto perdido (`posSalvar`), **salvar
  por etapas** e a trava de permissão do `salvarEv()`.
- **2º pedido no mesmo dia (18/10, imagem do modal):** *"precisa subir preenchido a data
  e escala"* — a tela de nova escala **abre já com data e agenda preenchidas**: a data
  do dia clicado e a agenda do filtro lateral (`depPadrao()`), que agora prefere uma
  agenda **que o usuário edita** e **que não é do distrito** (antes o Admin Distrital
  podia cair na ANP/Pastoral — e a escala ia para a lista compartilhada em vez do
  calendário). A opção "— escolher agenda —" saiu do select e o título já sai
  "Nova escala · <agenda>"; **só o texto nasce em branco**, para digitar ou ditar.
- Teste `test_fala_body.js` reescrito para o comportamento novo (**84 asserções**) e
  `test_lider_body.js` atualizado para a escala já preenchida (55) — suíte
  **34 suítes / 1077 asserções** zerada de falhas.
