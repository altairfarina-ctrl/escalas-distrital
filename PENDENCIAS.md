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

## Concluídas

*(mover os itens para cá quando forem implementados)*
