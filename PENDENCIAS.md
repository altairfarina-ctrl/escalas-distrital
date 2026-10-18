# Pendências

> Itens combinados e **ainda não implementados**. Ao concluir, mover para "Concluídas".
> (As linhas citadas são as de 17/10/2026 e podem ter deslocado com as edições.)

---

## 1. Excluir escala e manter a digitação anterior — esclarecer o que some

**Registrado em:** 18/10/2026 · **Status:** aguardando esclarecimento

- O usuário relatou: "se excluir uma escala está sumindo os lançamentos para tal
  escala; precisaria manter a digitação feita anteriormente à exclusão".
- **Dúvida:** é o texto digitado no modal (sem salvar) que some ao clicar 🗑, o texto
  da escala excluída que deveria vir pré-preenchido na próxima, ou outras escalas do
  mesmo dia que estavam sumindo junto (bug)? (A pergunta foi feita e ainda sem
  resposta.)
- *Obs.: a outra dúvida do dia — ordem alfabética "das demais igrejas" — foi
  resolvida em 18/10 (ver Concluídas).*

Todos os itens combinados até 18/10/2026 foram implementados, testados
(suíte completa zerada de falhas) e **commitados localmente** (nada foi
empurrado para o Vercel — antes de qualquer `git push`, perguntar).

---

## Concluídas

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
