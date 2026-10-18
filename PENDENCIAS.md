# Pendências

> Itens combinados e **ainda não implementados**. Ao concluir, mover para "Concluídas".
> (As linhas citadas são as de 17/10/2026 e podem ter deslocado com as edições.)

---

## 1. Admin Local: não cadastrar administradores nem usuários de outra igreja

**Registrado em:** 17/10/2026 · **Status:** pendente

**O que foi pedido:**

1. O **Admin Local não pode** cadastrar usuário com nível **administrador** (Admin Distrital).
2. O **Admin Local não pode** cadastrar usuário **para outra igreja** — somente para a igreja em que ele está cadastrado.

**Onde mexer no `index.html`:**

| Ponto | Linha | Situação hoje |
|---|---|---|
| `#usNivel` (opções do select) | 939–944 | Oferece `admin_dist` e `admin_local` a qualquer um que abra o formulário |
| `fillIgrejas()` | 1422 | Preenche `#usIgreja` com **todas** as igrejas, sem filtrar pelo papel |
| `saveUser()` – alterando | 1554–1575 | `canManageUser(alvo)` confere só a igreja de destino **atual**; não impede trocar `dados.igreja` nem subir `dados.nivel` para `admin_dist` |
| `saveUser()` – cadastrando | 1576+ | Confere apenas duplicidade; **não** confere `dados.igreja === ROLES.admin_local.myChurch` nem `dados.nivel` |

**Regra sugerida** (quando `S.role==='admin_local'`):

- `#usIgreja` travado em `ROLES.admin_local.myChurch` — mesma ideia já usada no `#alSel` (linha 2305);
- `#usNivel` sem a opção `admin_dist`;
- validação **também** em `saveUser()`, não confiar só na interface.

**Backend – `supabase/functions/criar-usuario/index.ts`:**

- ✔ igreja já é validada: o admin_local só cria/exclui/atualiza na própria igreja (linhas 64, 83–86, 100–103);
- ⚠ **`nivel` não é validado**: é gravado pelo cliente direto em `public.users` (`index.html`, linha 1584). Confirmar se a RLS (ou uma trigger) impede um admin_local de gravar `nivel='admin_dist'`; se não impedir, essa checagem precisa entrar aqui.

---

## 2. Zoom na grade da agenda no celular

**Registrado em:** 17/10/2026 · **Status:** pendente

**O que foi pedido:** ter **zoom na grade da agenda** também no app do celular (aumentar/reduzir a agenda como já faz no desktop).

**Situação hoje:**

- O controle de zoom (`.zoomctl`, botões `− % ＋`) só existe na **toolbar do desktop** (`index.html`, linha 706–709).
- No celular ele é **desligado de propósito**: `.zoomctl{display:none}` (linha 496) e `main{zoom:1!important}` (linha 497) — comentados como "zoom é recurso do desktop".
- O `zoom` em CSS **não funciona no Safari do iPhone/iPad** (não suportado) — no desktop Chrome/Firefox funciona. Por isso a implementação precisa ter caminho alternativo.
- A grade no celular já tem **rolagem própria** (`#viewCal` → `.scrollx`, linhas 495–501) com cabeçalho congelado (`.wdays{position:sticky}`), e os dias têm largura fixa — então **ampliar é viável**, só falta o controle e o mecanismo.

**Onde mexer no `index.html`:**

| Ponto | Linha | O que fazer |
|---|---|---|
| `@media (max-width:980px)` | 496–497 | Liberar `.zoomctl` e permitir escala > 1 no celular (hoje forçam `zoom:1`) |
| `#zoomBox` (controle − % ＋) | 706–709 | Passar a existir também no celular — hoje só está na `.toolbar` do desktop |
| `ZOOMS` / `aplicaZoom()` / `zoomPasso()` | 1179–1200 | Verificar os passos no celular (provavelmente 0.8 … 2, sem os 0.7/0.8 do desktop que encolhem demais) |
| Largura dos dias | — | Em vez de `zoom:`, usar largura variável da coluna (ex.: `--diaW`) para funcionar no Safari também |

**Caminho sugerido (2 opções):**

1. **Simples** — repetir o `zoom:` CSS no celular (`main{zoom:var(--zoom)}`), mexendo em `#viewCal{height}` e `.wdays{position:sticky}`. Rápido, mas **não funciona no Safari do iPhone**.
2. **Robusta** — parâmetro `--diaW` (largura da coluna do dia) que o `zoomPasso()` altera; a grade fica mais larga/estreita e a `.scrollx` rola na horizontal. Funciona em **todos** os aparelhos (inclusive iPhone).

**Atenção:** o `@media print` (linha 350–351) mantém `zoom:1` — a impressão **não pode** herdar o zoom do celular.

---

## 3. Celular: AGENDA PASTORAL e AGENDA ASSOCIAÇÃO lado a lado

**Registrado em:** 17/10/2026 · **Status:** pendente

**O que foi pedido:** no celular, a **Agenda Associação (ANP) fica na coluna ao lado** da Agenda Pastoral — em vez de uma embaixo da outra, como hoje.

**Situação atual (por que fica embaixo):**

No celular `#agList` já é um grid de 2 colunas, **mas os títulos de grupo atravessam a largura toda**:

| Ponto | Linha | Regra |
|---|---|---|
| Grid do celular | 469 | `#agList{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px}` |
| Títulos atravessando | 470 | `#agList .ghead{grid-column:1/-1}` (mesma regra do desktop, linha 164) |
| Geração do HTML | 2357–2377 | `renderSide()` monta tudo numa string só: título do filtro → itens → `gHead('Agenda Pastoral')` → itens → `gHead('Agenda Associação')` → itens |

Como `ghead` ocupa a linha inteira, o Pastoral "fura" o grid, sobra uma célula vazia ao lado do `Pr. Erivando`, e o Associação fura de novo — resultado: vertical, um embaixo do outro.

**Como resolver (caminho sugerido):**

Embrulhar cada grupo (título + seus itens) num `<div class="gblk">` e usar `display:contents` para não mexer no desktop:

1. `renderSide()` (linhas 2357–2377) passa a gerar:
   `<div class="gblk"><div class="ghead">…</div>…linhas…</div>` para cada um dos 3 grupos.
2. Desktop: `.gblk{display:contents}` — o wrapper "some" e o layout atual **continua idêntico** (nada muda no site).
3. Celular (bloco `@media (max-width:980px)`):
   - `.gblk{display:block}` (ou `grid`) para o wrapper valer de novo;
   - `.gblk .ghead{grid-column:auto}` — o título volta a caber na própria coluna;
   - o bloco **Filtro Escalas** com `grid-column:1/-1` (mantém os itens 2 a 2 como hoje, são 7);
   - o bloco **Agenda Pastoral** em `grid-column:1` e o **Agenda Associação** em `grid-column:2` — lado a lado, na linha ao lado.

**Pontos de atenção:**

- `display:contents` precisa de `!important`? Não — basta vir **antes** do `#agList .ghead` no cascade, ou usar especificidade maior.
- Se no futuro houver **mais de um pastor** (vários em `DEPTS.filter(d=>d.past)`) ou mais de uma agenda de associação, a coluna daquela agenda cresce para baixo e o vizinho continua no alto — comportamento natural do grid, mas vale conferir.
- O bloco do **Filtro Escalas** continua atravessando as 2 colunas; o `#btnDeps` (que no celular volta para `.agh`) não é afetado.
- `#agList .sub` (mensagem "Nenhuma agenda") já está com `grid-column:1/-1` (linha 475) — precisa continuar atravessando quando os grupos não existem.

---

## 4. Excluir usuário não pode apagar as escalas que ele lançou

**Registrado em:** 18/10/2026 · **Status:** pendente (comportamento atual já é o desejado — falta formalizar com teste)

**O que foi pedido:** quando o Admin Distrital exclui um **membro líder**, um **Admin Local** ou outro **Admin Distrital**, as **escalas lançadas por esse usuário não podem ser excluídas** — elas devem continuar na agenda.

**Comportamento atual (já correto):**

| Caminho | O que acontece hoje |
|---|---|
| Protótipo (`delUser`, linha 1607) | Remove só de `USUARIOS`; **não toca** em `S.EV`/`EVSTORE` — as escalas ficam. |
| Supabase (`supabase_schema.sql`, linha 89) | `events.created_by` tem `on delete set null` — o usuário é apagado, a escala **perde o autor** (`created_by` → NULL) mas **não é excluída** (sem `cascade` naquele FK). |

**O que falta (para formalizar):**

1. **Teste de regressão** garantindo que `delUser()` não remove nenhuma escala do sistema (nem no protótipo nem no caminho Supabase).
2. **Melhoria opcional:** preservar o **nome do autor** na escala mesmo depois de o usuário ser excluído — hoje, no Supabase, `created_by` vira NULL e o nome se perde; no protótipo, o nome nem é gravado na escala. Ideia: gravar `autorNome` (texto) junto da escala, para a escala mostrar "lançada por X" mesmo depois de X sair do sistema.

---

## 5. Destacar com cor diferente a última agenda marcada/clicada na lateral

**Registrado em:** 18/10/2026 · **Status:** pendente

**O que foi pedido:** a **última opção marcada/clicada** no FILTRO ESCALAS da lateral deve ficar com **cor diferente** das demais — um destaque visual para mostrar qual agenda o usuário acabou de interagir.

**Situação hoje:**

- Cada linha da lateral é um `.ag` com um `.box` (checkbox) que já usa a **cor própria da agenda** (`--c`):
  - `.ag .box{border:2px solid var(--c)}` — vazio com a borda na cor da agenda (linha 158);
  - `.ag.on .box{background:var(--c)}` — preenchido com a cor da agenda + ✓ quando marcado (linhas 159–160).
- O clique chama `tog(id)` (linha 2423), que só alterna `S.on` e chama `renderSide();renderCal()` — **não guarda qual foi o último clicado**.
- Ou seja: todas as agendas marcadas ficam **visualmente iguais** (cada uma com a sua cor, sem diferenciação de "última ação").

**Onde mexer no `index.html`:**

| Ponto | Linha | O que fazer |
|---|---|---|
| `S` (estado) | ~1103 | Acrescentar um campo `lastDep:null` para guardar o id da última agenda clicada |
| `tog(id)` | ~1740 | Gravar `S.lastDep=id` antes de `renderSide();renderCal()` |
| `agRow(d)` | 2411–2415 | Comparar `d.id===S.lastDep` e acrescentar uma classe extra (ex.: `last`) no `<div class="ag">` |
| CSS `.ag.last` | 156–161 | Estilo do destaque: fundo mais forte, borda grossa ou glow na cor da agenda (ex.: `background:rgba(47,140,255,.15)` ou `box-shadow:0 0 0 2px var(--c)`) |
| `@media print` | 350 | Garantir que o destaque **não vai para o papel** (o `.side` já é oculto, então provavelmente não precisa de nada) |

**Detalhes a decidir ao implementar:**

1. **O destaque some ao desmarcar?** Duas opções:
   - (a) o destaque acompanha o **último clique**, seja para marcar **ou** desmarcar (mostra "foi este que você mexeu por último");
   - (b) só aparece quando a agenda está **marcada** (desmarcou, some o destaque).
2. **Cor do destaque:** usar a própria cor da agenda (`--c`) num fundo/borda mais saturado, ou uma cor fixa (ex.: azul `#2F8CFF`) para todas, independente da agenda?
3. **Persistência:** o `lastDep` vale só **na sessão** (recarregou a página, zera) — não precisa ir para o `localStorage`/Supabase.

---

## Concluídas

*(mover os itens para cá quando forem implementados)*
