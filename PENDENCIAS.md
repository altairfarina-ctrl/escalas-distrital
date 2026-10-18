# Pendências

> Itens combinados e **ainda não implementados**. Ao concluir, mover para "Concluídas".
> (As linhas citadas são as de 17/10/2026 e podem ter deslocado com as edições.)

---

## Nenhuma pendência aberta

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
- Teste `test_fala_body.js` (45 asserções, `SpeechRecognition` falso) — suíte total
  **33 suítes / 959 asserções** zerada de falhas.
