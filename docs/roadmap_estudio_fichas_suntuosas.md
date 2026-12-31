# Documento Mestre de Diretrizes Técnicas e de Produto — Estúdio de Fichas Suntuosas

> **Projeto:** **Forja de Fichas RPG** (`Chimiasama/Criador-de-fichas-de-rpg`)  
> **Referência estética e de exportação:** **Forja 2024** (`Chimiasama/Forja-2024`)  
> **Data do levantamento:** 31/12/2026  
> **Escopo:** Diagnóstico real do código, arquitetura alvo (**Word + Excel + Estúdio Visual de RPG**), padrões de arte/tipografia/temas, plano em ondas incrementais e checklist de validação.  
> **Princípio inegociável:** **100% funcional offline**, simples para leigos no celular e poderoso no PC, com exportação em PDF/impressão tão suntuosa quanto — ou superior à — do `Forja-2024`.

---

## 1. Sumário Executivo & Identidade dos Repositórios

| Item | `Criador-de-fichas-de-rpg` (Este repo) | `Forja-2024` (Referência) |
|---|---|---|
| **Nome real exibido** | **Forja de Fichas RPG** (`index.html`, `metadata.json`), **Forja de Fichas** (`capacitor.config.json`), **Forja** (`windows/Forja.csproj`) | **Forja 2024** (`README.md`, `index.html`, `metadata.json`) |
| **`package.json` `name`** | `react-example` (herança de template) | `react-example` (herança de template) |
| **Propósito** | Criador/editor modular genérico de fichas (23 presets de sistemas, multi-plataforma Web + Android + Windows) | Ficha + compêndio + criador guiado especialista em D&D 2024 PT-BR |
| **Stack principal** | React 19, Vite 8, Tailwind v4, TS 7 *(sem `strict`)*, Capacitor 7 (Android), .NET 10 WebView2 (Windows) | React 19, Vite 8, Tailwind v4, TS 7, `vite-plugin-pwa` (Workbox) |
| **Temas** | 12 temas de papel (`PAPER_THEMES`) + 12 temas de UI (`APP_THEMES`) | 2 modos (Claro/Escuro) × 14 paletas (`ThemePalette`) + override por ficha (`sheetTheme`) + override no PDF (`accentTheme` × `paperTheme`) |
| **Arte / Skins** | 27 SVGs offline (`artLibrary.ts` / `systemArt.ts`), 7 molduras (`PageFrameStyle`), 8 cantoneiras (`CornerOrnament`), `PageArtwork` (`stamp`/`watermark`/`pattern`) | 1 skin em aquarela completa (`elfico`: `page-bg.webp` + 4 `corner-*.webp` RGBA + `pdf-a4-bg.jpg`) + fallback SVG vetorial em 12 temas + >240 artes WebP de conteúdo |
| **Fontes** | 4 estilos via **Google Fonts CDN** (`Fraunces`, `Cinzel`, `Outfit`/`Plus Jakarta Sans`, `JetBrains Mono`) — **sem arquivos locais** | **100% locais** via `@fontsource` (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`) |
| **Exportação PDF** | `window.print()` / `PrintManager` Android + `@media print` (imposição A4: 1×, 2×, 4×) | **`jsPDF` `4.2.1` vetorial** sob demanda + fundo JPEG deduplicado (`'forja-theme-bg'`) + autoajuste PT-BR |
| **Exportação Imagem** | SVG manual (`exportImage.ts`) + PNG 2× via `<canvas>` (com divergências de fidelidade) | Não é foco (PDF é o entregável principal, inclusive cartas MTG/Tarô frente e verso) |
| **Persistência** | IndexedDB (`forja-de-fichas`, chave única `'current'` sem debounce) + `localStorage` (preferências) | `localStorage` (`forja2024_theme_v1`, `forja2024_palette_v1`, fichas) |
| **Testes** | 4 specs Playwright E2E/runner (`tests/`), sem Vitest/ESLint | Vitest (`themes.test.ts`, `pdf-export.test.ts`) + Playwright E2E + CI automático em push/PR |
| **Offline / PWA** | Sem `manifest.json` nem Service Worker (offline real só dentro de APK/Windows) | `vite-plugin-pwa` ativo *(nota: falta `webp` em `workbox.globPatterns`)* |

> **Lição central do `Forja-2024` (que explica sua beleza e nitidez):**  
> 1. **Zero texto ou números dentro das imagens** — toda tipografia é renderizada ao vivo ou como texto vetorial no PDF.  
> 2. **Separação estrita de eixos** — Claro/Escuro da interface × Tema visual × Papel do PDF.  
> 3. **Composição em camadas claras** — papel/aquarela suave no fundo (`page-bg`), adesivos transparentes com canal alfa real **apenas nos cantos/margens** (`corner-tl/tr/bl/br`), conteúdo protegido com padding seguro (`pb-16 sm:pb-24`) e zero duplicação entre fundo global e ficha.  
> 4. **PDF vetorial com rasterização seletiva** — `jsPDF` desenha linhas, bordas, cards, caixas e texto em vetor (nitidez infinita em impressão) e embute **uma única vez** o JPEG do fundo A4 via alias fixo (`'forja-theme-bg'`).  
> 5. **Autoajuste de texto PT-BR** — sanitização WinAnsi (`pdfSafe`) + `fitSingleLine` / `fitWrappedText` + quebra multipágina com `(cont.)`.

---

## 2. Diagnóstico Técnico Atual (`Criador-de-fichas-de-rpg`)

### 2.1. O que **MANTER** (pontos fortes reais)
- **Base multiplataforma funcional:** wrappers nativos prontos para **Android** (`native/android/SheetFilesPlugin.java` + Capacitor 7) e **Windows x64** (`windows/Forja.csproj` + WebView2 + Inno Setup).
- **Riqueza de domínio RPG:** 23 presets nativos (`SYSTEM_PRESETS`), 5 variantes de layout (`layoutVariants.ts`), 3 combos geométricos, 13 `snippets.ts`, 10 formas de zona (`shapeGeometry.ts` com `getShapeSafeInsets`), 16 tipos de widget (`WidgetType`), rolador offline multi-sistema (`src/utils/dice.ts`).
- **Fundamentos de edição valiosos:** multisseleção, alinhamento/distribuição, copiar/colar estilo e zonas entre páginas, trava por zona (`zone.locked`) e imagem (`artwork.locked`), imposição física (`single`, `two_up_a4`, `four_cards_a4`), modo **Em Branco (Lápis)** e **Modo Econômico de Tinta** restrito a impressão/exportação.
- **Presets visuais por bloco (`BlockAppearance`):** `tableLines`, `tableOutline`, `attributeLabel`, `fieldLook`, `spacing` — excelente ponte entre estética clássica e limpa.
- **Biblioteca SVG offline própria (`artLibrary.ts` / `systemArt.ts`):** 27 ilustrações vetoriais embutidas sem depender de rede.
- **Transformações em retratos e artes (`ImageTransform`):** zoom, pan, rotação e espelhamento X/Y já existentes.
- **Testes E2E valiosos:** os 4 arquivos em `tests/` cobrem fluxos críticos reais (migração IndexedDB 6 MB, fórmulas `=REF`, wrapping D&D 3.5, mobile 360px/390px, SVG em branco).

### 2.2. O que **REFATORAR** (gargalos e débitos reais encontrados)
1. **Persistência inteira sem debounce (`src/App.tsx:266-273`, `src/utils/storage.ts:140-156`):** toda tecla digitada grava **todas as fichas e todos os Base64** em uma única chave `'current'` no IndexedDB. Trava celulares simples rapidamente à medida que o usuário adiciona imagens/stickers.
2. **Undo/Redo em RAM por cópia integral (`src/App.tsx:78,179-235`):** `historyPast`/`historyFuture` armazenam até **35 cópias completas** de `SheetDocument[][]` (incluindo Base64!).
3. **Monolitos acoplados:** `src/App.tsx` (**2.433 linhas**), `src/components/studio/RightInspector.tsx` (**1.188 linhas**), `src/components/canvas/ZoneContainer.tsx` (**893 linhas**), `src/components/widgets/StructuredWidgets.tsx` (**843 linhas**).
4. **Motor de fórmulas embrionário (`src/utils/derivedValue.ts`, 24 linhas):** aceita **apenas** `=SIGLA±N` dentro do widget `derived`, não entende dados SWADE (`d4`–`d12+2`), não referencia perícias/tabelas/outros derivados, não detecta ciclos.
5. **Auto-cálculos frágeis por substring em `src/App.tsx:516-652`:** D&D/Tormenta sincroniza `sk.misc` *(omitindo `pf2e` e `osr_a5`)*; SWADE varre rótulos por substring (`vigor`, `lutar`, `aparar`, `resist`, `carga`) e sobrescreve campos manuais silenciosamente.
6. **Inconsistência e fragilidade no CSS de layout/impressão:**
   - `ZoneContainer.tsx:678` usa CSS `zoom: safeContentScale` (não padronizado entre engines).
   - `FitText.tsx` / `src/index.css:161` dependem de `field-sizing: content` (suporte limitado fora de Chromium recente).
   - `@page` conflita entre `margin: 0` inline (`App.tsx:1402`) e `margin: 4mm` (`src/index.css:114`).
   - `ZoneContainer.tsx:670` usa `overflow-y-auto` em modo edição (podendo esconder conteúdo que não cabe no papel sem sinalização clara de estouro).
7. **Exportação SVG/PNG divergente do editor (`src/utils/exportImage.ts`):** ignora `contentScale` (doc e zona), ignora Google Fonts (cai para `Georgia`/`sans-serif`/`monospace`), usa heurística fixa `size * 0.64` para quebra de linha, `divider` ignora `label`/`style`, `tracker` ignora `stepLabels` e desenha `diamond` como retângulo, `ammo` corta em 24 (editor vai até 30), `table` omite o rodapé de auto-soma, e export múltiplo dispara vários downloads via `setTimeout` sem `.zip`.
8. **Dependências e arquivos mortos:**
   - Em `package.json`: `@google/genai`, `express`, `dotenv`, `motion` **não são importados em nenhum arquivo**.
   - Em `public/assets/aistudio/`: 2 screenshots `.jpg` órfãos (~**1 MB**) indo para `dist/`, APK Android e instalador Windows.
   - `TemplateGalleryModal.tsx:78-85` executa `useMemo` pesado (monta todos os 23 presets) mesmo com o modal fechado.
9. **Qualidade estática e validação:**
   - `tsconfig.json` **sem `"strict": true`**.
   - Sem ESLint/Biome/Prettier e sem testes unitários (Vitest).
   - CI em `.github/workflows/` roda **apenas manualmente** (`workflow_dispatch`).
   - `src/utils/importSheet.ts` não valida vários campos opcionais (`pageFrame`, `paperScaleMode`, `printImposition`, `fontStyle`, `contentScale`, `cornerOrnament`, `zIndex`) e bloqueia `image/svg+xml` vindo de upload externo.
10. **Falso "100% offline" no navegador:** fontes vêm do Google Fonts CDN (`index.html:19-24`) e não há `manifest.json` nem Service Worker.
11. **Pequenas inconsistências de UI:** modal rápido `+ Bloco` (`App.tsx:2244-2355`) lista 14 de 16 blocos (faltam `header` e `derived`); `Escape` não fecha modais/drawers; `TemplateGalleryModal` desenha todas as prévias como `<rect>` simples; falta `ResizeHandle` superior (`n`, `nw`, `ne`).
12. **Documentação existente desatualizada:**
    - `docs/DOCUMENTACAO_TECNICA.md` ainda fala em 14 presets (são **23**), 5 temas (são **12+12**), 4 fontes (há **Cinzel**), `localStorage` (já é **IndexedDB**), ausência de `overflow-y-auto` e 32 perícias SWADE (são **33**).
    - `docs/PLANO_DE_IMPLANTACAO.md` ainda está no futuro, mas a maior parte já foi entregue.
    - `docs/ROADMAP.md` parou na Fase 6 (tudo `[x]`), antes dos wrappers Android/Windows, IndexedDB, `PageArtwork` e `BlockAppearance`.

### 2.3. O que **FALTA** para atingir a visão **Word + Excel + Estúdio Visual `Forja-2024`+**
- **Estúdio visual direto na página:** arrastar/redimensionar/rotacionar/espelhar figurinhas (`stamp`) e marcas d'água **direto no `SheetCanvas`** (hoje só no mini-SVG dentro de `PageArtworkPanel.tsx`).
- **Molduras e cantos modulares estilo `Forja-2024`:** kits de arte em aquarela/ilustração (`page-bg`, `corner-tl/tr/bl/br` RGBA, beiradas repetíveis 9-slice, `pdf-a4-bg` + versão leve de continuação/grimório).
- **Desenho livre em camada sobre a página inteira** (hoje só existe dentro do widget `drawing` de `420px`).
- **Painel real de camadas** (visualizar árvore, ocultar, travar, opacidade, agrupar, trazer/enviar para frente/trás/topo/fundo — hoje `RightInspector` tem apenas "Trazer para frente").
- **Coordenadas físicas únicas (mm/pt)** + suporte a **Carta (US Letter)** + **margens configuráveis** + **cabeçalho/rodapé automático** + **fluxo Word** (blocos expansíveis e listas repetíveis que criam página nova automaticamente).
- **Motor de fórmulas seguro (Excel)** com DAG, funções úteis, referências entre campos/tabelas/páginas, **formatação condicional** e **construtor visual para leigos**.
- **Exportação PDF vetorial nativa (`jsPDF` ou híbrida)** com **fontes locais embutidas (PT-BR completo)**, zero dependência da caixa de diálogo imprevisível do navegador e fidelidade milimétrica entre tela e PDF.
- **Gestos mobile modernos:** `pinch-to-zoom`, pan confortável com dois dedos, `bottom sheets` recolhíveis no lugar das gavetas laterais apertadas em 360px.
- **Empacotamento e compartilhamento de templates:** arquivo `.forjatpl` / `.json` versionado com assets embutidos/deduplicados, além de `.zip` para exportar páginas PNG/SVG em lote.

> **Notas rápidas para o `Forja-2024` (aproveitamento cruzado):**  
> Ao evoluir o `Forja-2024` em paralelo, vale corrigir: `webp` ausente em `vite.config.ts` (`workbox.globPatterns`), `html2canvas` citado no `README.md` mas inexistente, 2 JPEGs órfãos (~1,67 MB) em `src/assets/images/`, `mago.webp` em `420×560` (única classe fora de `600×800`), e alinhar `MARGIN = 10mm` / `SAFE_BOTTOM = 284mm` do PDF `elfico` à área segura `12%–88% × 12%–85%` de `doc/13_guia_artes_temas_e_pdf.md`.

---

## 3. Decisões Críticas de Arquitetura & Gargalos

### 3.1. Separação rígida de **5 Camadas** (com trava e visibilidade independentes)

Nunca misture arte decorativa com dados preenchíveis no mesmo `zIndex` solto. Adote uma pilha canônica fixa por página:

| Ordem | ID da Camada | Conteúdo | Travável por padrão? | Sai no PDF? |
|---|---|---|---|---|
| **L0** | `paper-background` | Cor do papel, textura/estampa em aquarela (`page-bg` / `pdf-a4-bg`), padrão repetido (`pattern`) e marcas d'água | Sim (destrava ao editar fundo) | Sim (respeitando *Modo Econômico de Tinta*) |
| **L1** | `frame-borders` | Moldura de página (`PageFrame`), beiradas repetíveis (9-slice) e cantoneiras modulares (`TL/TR/BL/BR`) | Sim | Sim (vetor ou PNG/WebP RGBA em alta) |
| **L2** | `content-zones` | Zonas preenchíveis, cabeçalhos/rodapés, campos curtos/ricos, números, checkboxes, bolinhas, tabelas, listas repetíveis, retratos | Não (cadeado por zona/camada) | Sim (**sempre vetorial no PDF**, exceto foto do retrato) |
| **L3** | `ornaments-freehand` | Figurinhas/adesivos RGBA (`stickers`), selos, carimbos, traço livre/rabiscos sobre a página | Opcional | Sim (exceto itens marcados `printVisible: false`) |
| **L4** | `editor-guides` | Grade, guias magnéticas, caixas de seleção, alças de resize/rotação, margens seguras, alertas de estouro de texto, ícones de cadeado/fórmula | N/A (somente editor) | **NUNCA** |

**Regra de ouro (herdada do `Forja-2024`):** em telas de ficha/edição, stickers de canto (`TL/TR/BL/BR`) nunca bloqueiam cliques (`pointer-events: none` quando a camada `L1`/`L3` está travada ou em modo `play`).

---

### 3.2. Coordenadas únicas e fiéis: Celular ↔ PC ↔ PDF (mm / pt)

**Problema atual:** o editor usa pixels lógicos (`794×1123`) misturados com CSS `zoom`, `field-sizing: content` e `transform: scale(...)`, enquanto o PDF depende do motor de impressão de cada navegador/WebView (que muda margens, quebra de linha e fontes!).

**Decisão arquitetural obrigatória:**
- **Sistema canônico de armazenamento em milímetros (`mm`)** para geometria de página, margens, zonas, stickers e traços livres; e **pontos tipográficos (`pt`)** para fontes e espessuras de linha (`1 pt = 25.4 / 72 mm ≈ 0.352778 mm`).
- **Tamanhos físicos suportados (retrato/paisagem):**
  - `a5`: `148 × 210 mm`
  - `a4`: `210 × 297 mm` *(padrão)*
  - `letter`: `215.9 × 279.4 mm` *(Carta — novo!)*
  - `a3`: `297 × 420 mm`
- **Conversão única `src/core/units.ts`:**
  ```ts
  export const MM_TO_PX_96 = 96 / 25.4; // ≈ 3.7795275591 px/mm (apenas projeção de tela)
  export const PT_TO_MM = 25.4 / 72;    // ≈ 0.3527777778 mm/pt
  export const pxToMm = (px: number) => px / MM_TO_PX_96;
  export const mmToPx = (mm: number, viewZoom = 1) => mm * MM_TO_PX_96 * viewZoom;
  ```
- **Projeção única no canvas:**
  - **Remover `zoom` CSS** de `ZoneContainer` e substituir `field-sizing: content` por medição JS controlada (`scrollHeight` / `ResizeObserver`) ou renderização explícita de altura em modo impressão/PDF.
  - O palco (`SheetStage`) tem tamanho base exato em `mm * MM_TO_PX_96`, e o zoom da câmera (`pinch`, `Ctrl+Scroll`, `Ajustar`) aplica **apenas um `transform: translate(panX, panY) scale(zoom)`** com `transform-origin: 0 0`.
  - Toda conversão de toque/ponteiro para o documento passa por `clientToSheetMm(clientX, clientY, stageRect, zoom)`.
- **Resultado prático:** o `x=18mm, y=42mm, w=60mm, fontSize=9pt` da tela do celular de 360 px, do monitor 4K e do PDF gerado em `jsPDF({ unit: 'mm' })` é **matematicamente o mesmo ponto**.

---

### 3.3. Três eixos visuais independentes (UI × Papel × Saída)

Assim como o `Forja-2024` separa Claro/Escuro × Tema × PDF, o `Forja de Fichas RPG` deve separar explicitamente:

1. **Eixo 1 — Modo & Tema da Interface do App (`appAppearance`):**
   - `mode: 'light' | 'dark' | 'system'` (claro/escuro confortável para os olhos durante a criação).
   - `accentTheme` (ex.: `atelier`, `ardosia`, `carmesim`, `botanico`, `nautico`, `terminal`).
   - **Nunca** altera as cores da ficha exportada.
2. **Eixo 2 — Papel & Kit Visual da Ficha (`sheet.paperStyle`):**
   - Cor do papel / textura / `page-bg` + `borderKit` (`TL/TR/BL/BR` + arestas) + paleta semântica da folha (acento, borda de card, fundo de card, texto principal, texto secundário) + combinação tipográfica (`displayFont`, `bodyFont`, `monoFont`).
   - Um usuário pode editar **confortavelmente no Modo Escuro da UI** uma ficha em **Papel Pergaminho Claro** pronta para imprimir!
3. **Eixo 3 — Perfil de Saída / Exportação (`exportProfile`):**
   - `fidelity`: fiel à tela (com todas as estampas, stickers, fundo e cores).
   - `ink_saver`: mantém tipografia, molduras finas e bordas vetoriais, mas remove preenchimentos escuros/estampas pesadas (economia real de toner/tinta).
   - `blank_pencil`: esvazia valores preenchidos mantendo rótulos, linhas, caixas e fórmulas estruturais para jogar a lápis na mesa.
   - `paper_override`: permite trocar papel/tema **somente no PDF gerado** (ex.: exportar variante escura para tablet e clara para impressão sem duplicar a ficha).

---

### 3.4. Motor de Fórmulas Seguro (lado Excel)

**Requisito:** zero `eval`, zero `new Function`, zero regex frágil que quebra em Unicode PT-BR.

#### Arquitetura `src/core/formula/`
1. **Tokenizer + Parser Descendente Recursivo (AST puro):**
   - Operadores: `+`, `-`, `*`, `/`, `^`, `%`, unário `-`, parênteses `( )`.
   - Comparadores e lógica: `=`, `!=`, `<`, `<=`, `>`, `>=`, `E/AND`, `OU/OR`, `NAO/NOT`.
   - Literais: números (suportando `,` ou `.` decimal em PT-BR), strings (`"texto"`), booleanos, **notação de dado SWADE** (`d4`, `d6`, `d8`, `d10`, `d12`, `d12+1`, `d12+2`).
   - Funções seguras whitelistadas:
     - Matemática: `MIN`, `MAX`, `SOMA/SUM`, `MEDIA/AVG`, `PISO/FLOOR`, `TETO/CEIL`, `ARRED/ROUND`, `ABS`, `CLAMP`, `MOD_D20(score)` *(equivale a `floor((x-10)/2)`)*, `DADO_LADO(d)`.
     - Condicional & texto: `SE/IF(cond, entao, senao)`, `CONTA/COUNT`, `CONTA_MARCADOS(range)`, `CONCAT`, `MAIUSC`, `SINAL(n)` *(ex.: `+3` / `-1` / `0`)*.
2. **Endereçamento legível e estável (sem quebrar ao renomear rótulo!):**
   - **ID estável interno** (ex.: `attr.for`, `skill.lutar`, `field.ca`, `table.armas.peso`).
   - **Apelido amigável visível** (ex.: `FOR`, `DES`, `MOD(DES)`, `SOMA(armas.peso)`, `MAX(pericias.nivel)`).
   - **Resolução PT-BR case/acento-insensitive** para digitação livre (`=força` → `attr.forca` com aviso se ambíguo).
   - **Migração:** a fórmula é salva com referência canônica `{id}` (opcionalmente exibida pelo apelido), evitando que mudar o título "Força" para "Vigor" quebre a ficha.
3. **Grafo de Dependências (DAG) + Detecção de Referência Circular:**
   - A cada edição de fórmula, extrai `deps[]` da AST e reconstrói o grafo incremental.
   - **Detecção de ciclo em $O(V+E)$** (DFS com cores branco/cinza/preto): ao encontrar ciclo `A → B → A`, marca os nós envolvidos com erro amigável (`#CICLO: A → B → A`) **sem travar o app**.
   - **Recálculo topológico:** só recalcula os nós afetados (`dirty`), mantendo performance instantânea em celulares simples.
4. **Tipagem explícita de resultado:**
   - `number | string | boolean | die | error`.
   - Erros semânticos claros em PT-BR: `#CICLO`, `#CAMPO_AUSENTE`, `#DIV_ZERO`, `#TIPO`, `#SINTAXE`.
5. **Formatação Condicional (regra declarativa):**
   - Lista de regras por campo/célula: `{ when: 'value <= 0', style: { textColor: '#991B1B', bgColor: '#FEE2E2', bold: true, badge: 'CRÍTICO' } }`.
   - Avaliada pelo mesmo motor AST, aplicada tanto no editor quanto no PDF vetorial!
6. **Experiência amigável para leigos (sem obrigar ninguém a decorar sintaxe):**
   - Botão `fx` abre um **Construtor Visual de Fórmula**: "Pegar campo..." (chips clicáveis), "Operação..." (`+`, `-`, `×`, `÷`, `arredondar para baixo`, `modificador D&D`, `somar coluna da tabela`, `se... então...`), com **prévia ao vivo do resultado** e **receitas em 1 clique** (ex.: *CA = 10 + mod DES*, *Aparar SWADE = 2 + metade de Lutar*, *Resistência = 2 + metade de Vigor*, *Carga = soma dos pesos*).
7. **Eliminação dos hacks hard-coded em `App.tsx`:**
   - Presets de D&D, Tormenta20, PF2e, CoC 7e e SWADE passam a declarar suas regras como **fórmulas explícitas e editáveis pelo usuário** (com opção de destravar/sobrescrever manualmente sem conflito).

---

### 3.5. Pacotes de Artes, Fontes PT-BR e Armazenamento Local (`IndexedDB`)

**Problemas atuais:** Base64 gigante inline no documento + chave única no IndexedDB + regravação a cada tecla + 35 cópias na pilha de Undo/Redo + fontes vindas de CDN.

**Arquitetura alvo:**
1. **IndexedDB normalizado (`forja-de-fichas-v2`):**
   - Store `documents` (`keyPath: 'id'`): apenas JSON estrutural leve (**dezenas de KB por ficha**!), salvo com **debounce de 300–500 ms** (+ flush imediato em `beforeunload`/`visibilitychange`/export).
   - Store `templates` (`keyPath: 'id'`): modelos pessoais.
   - Store `assets` (`keyPath: 'hash'`): **SHA-256** do conteúdo + **`Blob` binário real** (sem overhead +33% de Base64!) + metadados `{ mime, width, height, byteSize, kind, refCount }`. Se a mesma figurinha ou fundo aparecer em 10 fichas, é gravada **uma única vez**.
   - Store `packs` (`keyPath: 'id'`): kits de temas/fontes opcionais baixados ou importados localmente.
   - Store `meta`: preferências (`appAppearance`, `activeId`, `schemaVersion`).
2. **Pipeline de upload do usuário (anti-travamento em celular):**
   - Ao importar PNG/JPG/WebP/HEIC: redimensiona via `OffscreenCanvas` (fallback `<canvas>`) respeitando teto por tipo:
     - **Fundo A4/Carta:** max `1654 px` lado maior (~150–200 DPI), WebP/JPEG `q=0.82` (~180–320 KB).
     - **Sticker / canto transparente:** max `512 px` (builtin `320–512 px`), **WebP RGBA `q=0.82`** (~25–70 KB) — preservando canal alfa!
     - **Retrato de personagem:** max `800×1066` (3:4), WebP `q=0.82` (~60–120 KB).
   - Mostra **orçamento de armazenamento** (`navigator.storage.estimate()`) e limpeza de assets órfãos (`refCount === 0`).
   - **Segurança para SVG enviado pelo usuário:** se aceitar SVG externo no futuro, sanitizar estritamente (remover `<script>`, `on*`, `<foreignObject>`, URLs externas) ou rasterizar em WebP no import.
3. **Fontes 100% locais com PT-BR completo:**
   - Substituir Google Fonts CDN por pacotes `@fontsource/*` (ou `.woff2` próprios) contendo subset **`latin` + `latin-ext`** (testar obrigatoriamente: `á à â ã é ê í ó ô õ ú ç Á À Â Ã É Ê Í Ó Ô Õ Ú Ç º ª — “ ”`).
   - Carregamento **sob demanda por kit tipográfico** no app e cache PWA (`workbox.globPatterns` incluindo **`woff, woff2, webp, jpg, jpeg, png, svg`**).
4. **Undo/Redo leve:**
   - Armazenar **patches reversíveis** (ex.: JSON Patch / diffs estruturais ou Immer `produceWithPatches`) **apenas sobre metadados/IDs**, nunca duplicando blobs de imagem. Limite sobe de 35 para **100+ passos** gastando menos de 2 MB de RAM.

---

### 3.6. Exportação Híbrida (PDF Vetorial + Rasterização Seletiva)

Inspirada diretamente no `Forja-2024` (`src/utils/pdfSheetGenerator.ts` + `src/utils/pdf/palette.ts`), porém **genérica para qualquer ficha criada no editor**:

| Elemento | Como entra no PDF (`jsPDF`, `unit: 'mm'`, `compress: true`) | Motivo |
|---|---|---|
| Fundo aquarela / estampa (`L0`) | `addImage(..., 'JPEG' ou 'WEBP→JPEG', 0, 0, pageW, pageH, aliasFixo, 'FAST')` | Deduplicado 1× no PDF mesmo em 10 páginas (igual `'forja-theme-bg'`) |
| Cantos `TL/TR/BL/BR` e Stickers RGBA (`L1`/`L3`) | PNG/WebP RGBA decodificado para `<canvas>` → PNG com transparência real em 200–300 DPI (ou JPEG pré-composto sobre cor do papel quando opaco) | Bordas limpas sem halo branco/preto |
| Molduras geométricas, cards, grades, tabelas, bolinhas, checkboxes, ícones | **100% vetorial nativo do `jsPDF`** (ou paths convertidos de SVG simples) | Nitidez infinita em impressão laser/jato de tinta |
| Traço livre (`L3` / widget `drawing`) | **Vetorial** (`doc.lines` com Bézier/polyline suave) se for traço vetorial novo; raster 300 DPI se for bitmap legado | Não borra mesmo em zoom de 400% |
| Texto (títulos, campos, fórmulas resolvidas, tabelas, rodapé) | **Texto real selecionável/vetorial** com fontes **`.ttf` embutidas (subset PT-BR)** via `doc.addFileToVFS` + `doc.addFont` *(fallback Type 1 + `pdfSafe` caso fonte não esteja carregada)* | Texto nítido, copiável e pesquisável, com **acentuação PT-BR real** (superando o WinAnsi puro do `Forja-2024`!) |
| Retratos | JPEG/PNG em proporção real (`object-cover` pré-recortado no `<canvas>` segundo `zoom/pan/rotate/flip`) | Evita distorção e reduz tamanho do arquivo |

- **Coordenadas:** exatamente as mesmas `mm`/`pt` do editor!
- **Motor único de layout para PDF e SVG/PNG:** um `SheetRenderIR` (Intermediate Representation) converte o `SheetDocumentV2` resolvido (já com fórmulas avaliadas e estilos condicionais aplicados) em instruções agnósticas (`rect`, `roundedRect`, `line`, `path`, `text`, `image`, `clip`). Um adaptador gera **PDF (`jsPDF`)**, outro gera **SVG**, outro **PNG 2×/3×**. Fim definitivo da divergência entre tela, SVG, PNG e PDF!
- **Imposição:** manter `single`, `two_up_a4` e `four_cards_a4` (com marcas de corte tracejadas e verso espelhado opcional, inspirado nas cartas MTG/Tarô do `Forja-2024`!).
- **Exportação em lote:** empacotar múltiplas páginas PNG/SVG em **`.zip`** (ex.: `fflate`, ultra-leve e offline) em vez de disparar múltiplos downloads por `setTimeout`.
- **Manter `window.print()` / `PrintManager`** como fallback rápido/compatível com impressão direta no Android.

---

### 3.7. Versionamento do JSON & Templates Compartilháveis

- **Cabeçalho obrigatório em todo arquivo:**
  ```ts
  {
    format: 'forja-sheet' | 'forja-template' | 'forja-backup',
    schemaVersion: 2,
    appVersion: '2.0.0',
    exportedAt: '2026-12-31T15:30:00Z',
    // manifest opcional de assets empacotados
  }
  ```
- **Pipeline de migração puro (`src/core/migrations/`):** `migrateV1ToV2(raw)` converte automaticamente:
  - `x/y/w/h` em pixels (`794×1123`) → `mm` (`210×297`);
  - `PageArtwork` → `LayerNode` + `AssetRecord` deduplicado;
  - `derived` (`=SIGLA±N`) → `FormulaBinding` AST v2;
  - `drawing` Base64 → `AssetRecord` ou `FreehandStroke[]`;
  - Validação completa via schema declarativo (ex.: `zod` ou validadores puros tipados cobrindo **100% dos campos**, incluindo enums, limites de `zIndex`, `opacity`, dimensões e `dataUrl`/MIME).
- **Pacote de template compartilhável (`.forjatpl` / `.zip` leve ou `.json`):** exporta `document` + `assets` usados (deduplicados) + `thumbnail.webp` + `fonts` recomendadas (ou fallback local) + `meta` (autor, sistema, versão, tags, licença).

---

## 4. Arquitetura de Dados Alvo (`Word + Excel + Estúdio Visual`)

Esboço tipado de referência para o `schemaVersion: 2` (não substitui código de produção ainda):

```ts
export type LengthMm = number;
export type FontPt = number;

export type PaperSizeId = 'a5' | 'a4' | 'letter' | 'a3';
export type Orientation = 'portrait' | 'landscape';
export type LayerKind =
  | 'paper-background'
  | 'frame-borders'
  | 'content-zones'
  | 'ornaments-freehand';

export interface SheetDocumentV2 {
  schemaVersion: 2;
  id: string;
  name: string;
  systemId: string;
  systemName: string;
  updatedAt: number;

  paper: {
    size: PaperSizeId;
    orientation: Orientation;
    marginsMm: { top: LengthMm; right: LengthMm; bottom: LengthMm; left: LengthMm };
    safeContentInsetMm?: { top: LengthMm; right: LengthMm; bottom: LengthMm; left: LengthMm };
    bleedMm?: LengthMm;
    header?: HeaderFooterConfig; // texto com tokens: {nome}, {sistema}, {pagina}, {totalPaginas}
    footer?: HeaderFooterConfig;
    printImposition: 'single' | 'two_up_a4' | 'four_cards_a4';
  };

  theme: {
    presetId: string;            // ex.: 'floresta-elfica', 'grimorio-arcano', 'limpo'
    paperColor: string;
    cardBg: string;
    cardBorder: string;
    accent: string;
    text: string;
    mutedText: string;
    typography: {
      displayFontId: string;
      bodyFontId: string;
      monoFontId: string;
      baseSizePt: FontPt;
    };
    backgroundAssetHash?: string; // page-bg / pdf-a4-bg
    backgroundContinuationHash?: string; // versão mais leve para págs. extras/grimório
    borderKitId?: string;         // kit TL/TR/BL/BR + arestas T/R/B/L
    frameStyle: string;
  };

  layers: LayerConfig[];          // ordem fixa de grupo + flags locked/visible/opacity
  pages: SheetPageV2[];
  formulas: Record<string, FormulaBinding>;      // indexado por fieldId/targetId
  conditionalFormats: ConditionalFormatRule[];
  assetRefs: string[];            // hashes SHA-256 necessários (store `assets`)
}

export interface LayerConfig {
  id: string;
  name: string;
  kind: LayerKind;
  visible: boolean;
  locked: boolean;
  printVisible: boolean;
  opacity: number; // 0..1
}

export interface SheetPageV2 {
  id: string;
  name: string;
  useContinuationBg?: boolean;    // usa backgroundContinuationHash (estilo Grimório)
  flowMode: 'fixed' | 'word-flow'; // fixo (canvas) ou fluxo vertical multipágina
  items: PageItemV2[];
}

export type PageItemV2 =
  | ZoneItemV2
  | StickerItemV2
  | PatternItemV2
  | FreehandStrokeV2;

export interface ZoneItemV2 {
  kind: 'zone';
  id: string;
  layerId: string;
  title: string;
  shape: ZoneShape;
  rectMm: { x: LengthMm; y: LengthMm; w: LengthMm; h: LengthMm };
  zOrder: number;
  locked: boolean;
  keepTogether?: boolean;         // não quebrar entre páginas no fluxo Word
  canGrow?: boolean;              // expande verticalmente para listas/tabelas longas
  style: ZoneStyleV2;
  widgets: WidgetNodeV2[];        // text, richText, number, checkbox, dots, clock, table, repeater, portrait, divider, icon, derived
}

export interface StickerItemV2 {
  kind: 'sticker';
  id: string;
  layerId: string;
  assetHash: string;
  xMm: LengthMm;
  yMm: LengthMm;
  wMm: LengthMm;
  hMm: LengthMm;
  rotationDeg: number;
  flipX: boolean;
  flipY: boolean;
  opacity: number;
  blendMode?: 'normal' | 'multiply' | 'overlay';
  locked: boolean;
  printVisible: boolean;
}

export interface FreehandStrokeV2 {
  kind: 'stroke';
  id: string;
  layerId: string;
  tool: 'pen' | 'highlighter' | 'eraser';
  color: string;
  widthMm: LengthMm;
  opacity: number;
  pointsMm: Array<[LengthMm, LengthMm, number?]>; // [x, y, pressão opcional]
  locked: boolean;
}

export interface FormulaBinding {
  targetId: string;       // ex.: 'zone1.field.aparar' ou 'table1.footer.peso'
  expression: string;     // AST canônica: "=2 + FLOOR(attr.lutar / 2)"
  displayLabel?: string;  // visualização amigável PT-BR
  format?: 'number' | 'signed' | 'percent' | 'die' | 'currency' | 'text';
  decimals?: number;
  manualOverride?: string | number | null; // usuário pode sobrepor sem apagar a fórmula
}

export interface ConditionalFormatRule {
  id: string;
  targetId: string;       // campo ou coluna de tabela
  when: string;           // expressão booleana segura: "value <= 0"
  priority: number;
  style: {
    textColor?: string;
    bgColor?: string;
    borderColor?: string;
    bold?: boolean;
    badge?: string;
  };
}
```

### Zonas de preenchimento contempladas (nível Word + RPG)
- **Texto curto** (inline, sublinhado, caixa, pill) e **Texto rico/pautado/pontilhado** (negrito, itálico, listas, espaçamento de linha em `pt`).
- **Números** (inteiro, decimal PT-BR, sinalizado `+N`, steppers `+`/`-`).
- **Caixas de seleção** (quadrada, círculo, losango, estrela, coração, escudo — com `stepLabels` no editor e no PDF).
- **Marcadores / bolinhas** (`dots` 1–10 estilo Storyteller/Vampiro, meio-cheio opcional, relógios `4/6/8/12`).
- **Tabelas estruturadas** (colunas tipadas: texto/número/moeda/peso/fórmula/check, largura proporcional em `%` ou `mm`, cabeçalho fixo ao quebrar página, **rodapé de auto-soma exportável no PDF**).
- **Listas repetíveis (`repeater`)** (magias, ataques, talentos, itens, contatos — botão `+ Item`, reordenável por arraste, com `canGrow` para expandir e criar nova página automaticamente no fluxo Word!).
- **Retratos e mídia** (upload com crop `cover`, foco, zoom, rotação, flip, máscara em círculo/escudo/arco/octógono).

---

## 5. Especificação dos Kits de Arte, Tipografias e Presets de Estética

### 5.1. Estrutura padrão de um Kit de Tema (`assets/kits/<id>/`)

Evolução direta do formato validado no `Forja-2024/doc/13_guia_artes_temas_e_pdf.md`, agora com suporte a **beiradas repetíveis (9-slice)** e **figurinhas avulsas**:

```text
assets/kits/<id>/
├── manifest.json              # metadados, paleta, fontes recomendadas, safeInsetMm, versão
├── page-bg.webp               # 720×960, WebP q=78 (~40–65 KB) — prévia rápida/fundo sutil no app
├── pdf-a4-bg.jpg              # 1240×1754 (A4 150 DPI; opcional 2480×3508 @300 DPI sob demanda), q=82 (~150–250 KB)
├── pdf-a4-continuation.jpg    # moldura mais leve/ampla para págs. extras, grimório e tabelas longas
├── corner-tl.webp             # max 320–512 px, WebP RGBA transparente q=82 (~25–55 KB)
├── corner-tr.webp             # max 320–512 px, WebP RGBA transparente q=82 (~25–55 KB)
├── corner-bl.webp             # max 320–512 px, WebP RGBA transparente q=82 (~25–55 KB)
├── corner-br.webp             # max 320–512 px, WebP RGBA transparente q=82 (~25–55 KB)
├── edge-h.webp                # (opcional) aresta horizontal seamless (512×64 RGBA) — topo/rodapé
├── edge-v.webp                # (opcional) aresta vertical seamless (64×512 RGBA) — laterais
└── stickers/                  # (opcional) figurinhas temáticas avulsas RGBA (max 512 px, ~25–60 KB)
    ├── emblem.webp
    └── accent-01.webp
```

### 5.2. Regras Obrigatórias de Composição e Margens Seguras
- **Zero texto, letras, números, caixas ou marcas d'água dentro das imagens** — 100% do conteúdo textual permanece dinâmico e nítido em PT-BR.
- **Área central completamente limpa:**
  - **Folha principal (A4/Carta):** retângulo de **12% a 88% da largura** e **12% a 85% da altura** totalmente liso/papel uniforme.
    - Em **A4 (`210×297 mm`)**: margem segura aproximada `esq/dir ≥ 25 mm`, `topo ≥ 35 mm`, `base ≥ 44 mm` *(ou `12–15 mm` em kits leves de continuação/grimório!)*.
    - Em **Carta (`215.9×279.4 mm`)**: `esq/dir ≥ 26 mm`, `topo ≥ 33 mm`, `base ≥ 42 mm`.
  - **Folha de continuação / Grimório / Tabela longa:** retângulo livre de **6% a 94% da largura** e **6% a 93% da altura** (bordas finas).
- **Transparência real:** todo `corner-*.webp`, `edge-*.webp` e `sticker` deve ter canal alfa verdadeiro (`extrema=(0, 255)`), bordas limpas sem franja branca/cinza (`defringe`), evitando halos no papel escuro ou pergaminho.
- **Dois eixos:** no modo escuro da UI, o app apenas escurece a mesa ao redor da folha (ou atenua `page-bg.webp` se aplicado à UI, mantendo `opacity-15 brightness-75` como no `Forja-2024`). A folha em si continua fiel à cor escolhida pelo usuário!

### 5.3. Prompts Base (Reutilizáveis para Geração de Arte sem Texto)

> Troque apenas os campos entre `[COLCHETES]`.

#### A) Fundo A4 / Carta Pintado (`pdf-a4-bg.jpg`)
```text
A printable A4 (3:4 portrait) tabletop RPG character sheet border background illustration in [ESTILO: delicate hand-painted watercolor / vintage engraving / dark ink & wash / clean sci-fi blueprint].
Theme: [NOME E PALETA DO TEMA].

CRITICAL COMPOSITION RULES:
- The ENTIRE central rectangle (from 12% to 88% width and 12% to 85% height) MUST be completely EMPTY, plain, uniform [COR BASE DO PAPEL] smooth paper with NO boxes, NO lines, NO text, NO numbers, NO watermarks, NO symbols inside the center.
- ALL illustrations, motifs, and textures must stay strictly inside the OUTER BORDER margins so nothing gets covered by sheet content.
- Upper-left corner: [ELEMENTO TL].
- Upper-right corner: [ELEMENTO TR].
- Bottom-left corner: [ELEMENTO BL].
- Bottom-right corner: [ELEMENTO BR].
- Clean edges against the pale paper background (easy to slice as transparent stickers).
- ZERO text, ZERO letters, ZERO numbers anywhere in the image.
```

#### B) Canto Modular / Figurinha Transparente (`corner-*.webp` e `stickers/*.webp`)
```text
A single isolated tabletop RPG decorative [corner ornament facing inward from top-left / emblem sticker] in [ESTILO ARTÍSTICO].
Theme: [TEMA E PALETA].
Subject: [EX.: twisting ivy vine with golden acorns and tiny glowing leaf].
Isolated on a pure flat solid #FFFFFF white background (or transparent PNG), generous padding around edges, crisp clean silhouette for clean alpha cutout, soft shading, NO drop shadow, NO frame rectangle, ZERO text, ZERO letters, ZERO numbers.
```

#### C) Beirada / Borda Repetível Seamless (`edge-h.webp`)
```text
A thin horizontal seamless tileable ornamental border strip for a tabletop RPG character sheet, aspect ratio 8:1.
Theme: [TEMA E PALETA]. Style: [EX.: botanical vine / art deco brass / barbed runes / circuit trace].
Left and right edges MUST connect seamlessly when tiled horizontally. Centered horizontally, isolated on pure flat white background (for alpha cutout), delicate linework, ZERO text, ZERO numbers.
```

### 5.4. Biblioteca de Tipografias para RPG (100% Local + PT-BR `latin-ext`)

Todas devem ser carregadas localmente (`@fontsource` ou `.woff2` para tela + `.ttf` subset para embutir no `jsPDF`), com teste obrigatório de glifos PT-BR (`ã õ ç á é í ó ú â ê ô º ª —`):

| Perfil / Gênero | Display / Títulos | Corpo / Leitura | Números / Código | Uso ideal |
|---|---|---|---|---|
| **Fantasia Épica / Medieval** | `Cinzel` ou `Cormorant Garamond` | `Crimson Pro` / `EB Garamond` / `Plus Jakarta Sans` | `JetBrains Mono` | D&D, Pathfinder, Tormenta20, Floresta, Medieval |
| **Editorial Clássico** | `Fraunces` | `Inter` ou `Source Sans 3` | `JetBrains Mono` | Fichas versáteis e legíveis |
| **Gótico / Horror** | `UnifrakturMaguntia` *(títulos curtos)* ou `Cinzel Decorative` | `Libre Baskerville` / `EB Garamond` | `IBM Plex Mono` | Vampiro, Horror Gótico, Grimório |
| **Sci-Fi / Cyberpunk** | `Orbitron` ou `Oxanium` | `Rajdhani` ou `Space Grotesk` | `JetBrains Mono` | Cyberpunk, Starfinder, HUD Técnico |
| **Faroeste / Pulp** | `Rye` ou `Alfa Slab One` | `Lora` ou `Bitter` | `Courier Prime` | Deadlands, Velho Oeste |
| **Noir / Investigativo** | `Special Elite` ou `Playfair Display` | `Courier Prime` ou `Merriweather` | `Courier Prime` | Call of Cthulhu, Dossiê Anos 1920 |
| **Wuxia / Oriental** | `Noto Serif` / `Zhi Mang Xing` *(decor)* | `Noto Sans` | `IBM Plex Mono` | Lenda dos 5 Anéis, Wuxia |
| **Limpo / Tático / A11y** | `Plus Jakarta Sans` | `Plus Jakarta Sans` / `Atkinson Hyperlegible` | `JetBrains Mono` | Uso intenso em celular e acessibilidade |

> **Acessibilidade obrigatória (herdada do `Forja-2024`):** um toggle *"Fonte de leitura fácil"* troca automaticamente `displayFont` pela fonte `sans` legível (`Plus Jakarta Sans` ou `Atkinson Hyperlegible`).

### 5.5. Presets de Estética Prontos (Inspirados no `Forja-2024` + Novos Universos)

| Preset | Origem | Paleta principal (Papel / Acento / Secundária) | Direção de Cantos & Beiradas | Tipografia sugerida |
|---|---|---|---|---|
| **Padrão Limpo** | `Forja-2024` (`limpo`) | `#FFFFFF` / `#7F1D1D` / `#A8A29E` | Nenhuma (minimalista) | Limpo / Tático |
| **Floresta Élfica** | `Forja-2024` (`elfico`) | `#FCFBF4` / `#14532D` / `#84CC16` | Hera, bolotas douradas, fada/grilo/coruja/raposa | Fantasia Épica |
| **Geleira / Geada** | `Forja-2024` (`gelo`) | `#F6FAFF` / `#0369A1` / `#67E8F9` | Cristais de gelo, neve, raposa-do-ártico, pingentes | Fantasia Épica |
| **Chama & Brasa** | `Forja-2024` (`fogo`) | `#FFF8F1` / `#C2410C` / `#FACC15` | Pedra vulcânica, fênix, fagulhas, salamandra | Fantasia Épica |
| **Forja Carmesim** | `Forja-2024` (`forja`) | `#FAF7F5` / `#8A2420` / `#D97706` | Aço escovado, rebites de bronze, martelo/runas | Editorial / Fantasia |
| **Pergaminho Medieval** | `Forja-2024` (`pergaminho`) | `#F9F5EB` / `#854D0E` / `#B45309` | Iluminura medieval, pena/tinteiro, selo de cera | Fantasia Épica |
| **Corte das Fadas** | `Forja-2024` (`fadas`) | `#FFF7FB` / `#9D174D` / `#10B981` | Flores luminosas, cogumelos, borboletas | Fantasia Épica |
| **Grimório Arcano** | `Forja-2024` (`arcano`) | `#F5F6FC` / `#3730A3` / `#38BDF8` | Constelações douradas, selos rúnicos, astrolábio | Fantasia / Gótico |
| **Legado Dracônico** | `Forja-2024` (`dragao`) | `#FCF6F0` / `#991B1B` / `#CA8A04` | Escamas carmesim/ouro, tesouro, garras | Fantasia Épica |
| **Luz Celestial** | `Forja-2024` (`celestial`) | `#FFFEF5` / `#A16207` / `#38BDF8` | Penas brancas, halo solar, lírios, estrelas | Fantasia Épica |
| **Véu Sombrio** | `Forja-2024` (`sombra`) | `#F2F4F7` / `#334155` / `#94A3B8` | Névoa fria, lua prateada, corvo, lanterna | Gótico / Noir |
| **Abismo Aberrante** | `Forja-2024` (`aberracao`) | `#EEF7F5` / `#0F766E` / `#A855F7` | Esporos, tentáculos etéreos, olho místico | Gótico / Horror |
| **Plano Astral** | `Forja-2024` (`multidimensional`) | `#F7F5FF` / `#6D28D9` / `#06B6D4` | Anéis orbitais, portais geométricos, bússola planar | Sci-Fi / Fantasia |
| **Horror Gótico** | `Forja-2024` (`horror`) | `#FCF8F9` / `#881337` / `#475569` | Arcos de pedra, grade de ferro, candelabro, teia | Gótico / Horror |
| **Sci-Fi / Cyber Blueprint** | Novo (estende `cyber_blueprint`) | `#F4F9FD` / `#0369A1` / `#06B6D4` | Linhas técnicas, mira HUD, circuitos limpos | Sci-Fi / Cyberpunk |
| **Steampunk / Latão** | Novo (estende `latao_vapor`) | `#F7F1E3` / `#92400E` / `#0F766E` | Engrenagens finas, rebites, manômetro | Editorial / Faroeste |
| **Deadlands / Faroeste** | Novo | `#F6ECDA` / `#7C2D12` / `#A16207` | Pôster rasgado, ferradura, bússola, laço, bala | Faroeste / Pulp |
| **Noir / Dossiê 1920** | Novo (estende `dossier`) | `#F1EDE1` / `#1E3A5F` / `#57534E` | Clipe de papel, carimbo "CONFIDENCIAL", Art Déco | Noir / Investigativo |
| **Wuxia / Tinta & Bambu** | Novo | `#F8F6EE` / `#991B1B` / `#1E293B` | Bambu em nanquim, carimbo vermelho *hanko*, nuvens | Wuxia / Oriental |

*(Todos os presets devem ter variante **clara imprimível** por padrão; variantes escuras digitais como `Obsidiana`, `Cyber Dark` e `Abismo Escuro` permanecem disponíveis com alerta automático para "Modo Econômico de Tinta" ao imprimir.)*

---

## 6. Experiência Mobile-First + Desktop Pro

| Dimensão | Celular (`< 1024 px`) | Desktop (`>= 1024 px`) |
|---|---|---|
| **Modo inicial** | `Ficha` (jogar/preencher com conforto, sem arrastar blocos por engano) | `Editor` ou último modo usado |
| **Navegação & zoom** | **Pinça (`pinch-to-zoom`)**, pan suave com 2 dedos (1 dedo no espaço vazio), botão flutuante `Ajustar` | **`Ctrl + Scroll`**, barra de zoom (`25%`–`300%`), `Espaço + arraste` (pan), régua em `mm/cm` |
| **Painéis** | **Bottom sheets recolhíveis** (arrastar para subir/descer em `40%`/`85%`) com abas rápidas: `Camadas`, `Blocos`, `Estilo`, `Fórmulas`, `Arte` | Barras laterais redimensionáveis (Esquerda: Biblioteca/Camadas · Direita: Inspetor contextual) |
| **Manipulação de itens** | Alvos de toque ≥ `44×44 px`, alças compensadas pelo zoom, rotação por alça ou 2 dedos, toolbar flutuante curta (`Duplicar`, `Travar`, `Frente/Trás`, `Excluir`) | **8 alças de resize** (`n/s/e/w/nw/ne/sw/se`) + alça de rotação + setas `0.25mm`/`2mm` (`Shift`) |
| **Atalhos** | Barra de ação inferior (`Desfazer`, `Refazer`, `+ Bloco`, `Camadas`, `Exportar`) | `Ctrl+Z/Y`, `Ctrl+C/V/D`, `Ctrl+G` (agrupar), `Ctrl+L` (travar), `Ctrl+K` (paleta rápida), `Delete`, `Escape` fecha **qualquer** modal/drawer |
| **Edição de arte/stickers** | Arraste, escale e gire **direto na folha** (com camada `L3` destravada) | Mesmo fluxo + inputs numéricos exatos em `mm` / `°` / `%` |
| **Edição de fórmulas** | Construtor visual por chips (quase sem digitar) | Construtor visual + editor de fórmula inline com autocomplete e destaque de ciclo |

---

## 7. Plano de Execução em Ondas Incrementais

Cada onda entrega valor utilizável, mantém o app verde (`typecheck` + testes + `build`) e pode ser lançada separadamente.

### Onda 0 — Higiene, Base Offline & Qualidade Estática
- [ ] Limpar dependências mortas em `package.json` (`@google/genai`, `express`, `dotenv`, `motion`).
- [ ] Remover screenshots órfãos em `public/assets/aistudio/` (~1 MB).
- [ ] Uniformizar identidade (`Forja de Fichas RPG`) em `package.json` e criar `README.md` na raiz.
- [ ] Arquivar/atualizar `docs/DOCUMENTACAO_TECNICA.md`, `docs/PLANO_DE_IMPLANTACAO.md` e `docs/ROADMAP.md` (apontando para este documento mestre).
- [ ] Ativar `strict: true` no `tsconfig.json` (incrementalmente se necessário), adicionar **Vitest** e **ESLint/Biome**, e ativar CI automático em `push`/`PR`.
- [ ] Corrigir bugs rápidos já conhecidos: `useMemo` do `TemplateGalleryModal` rodando fechado, `Escape` fechando modais/drawers, 2 blocos faltantes no modal rápido `+ Bloco`.
- [ ] Embarcar fontes locais iniciais (`@fontsource` com `latin-ext`) e adicionar **PWA** (`vite-plugin-pwa` com `webp,woff,woff2` no precache).

### Onda 1 — Fundação de Canvas, Camadas, Coordenadas `mm/pt` & Persistência v2
- [ ] Criar `src/core/units.ts` (`mm`, `pt`, `px`, `a5/a4/letter/a3`).
- [ ] Definir `SheetDocumentV2` (`schemaVersion: 2`) e migração pura `migrateV1ToV2` com validação declarativa completa de importação.
- [ ] Migrar IndexedDB para `forja-de-fichas-v2` com stores `documents`, `templates`, `assets` (`Blob` + hash SHA-256), `packs`, `meta` + **debounce de 350 ms** e limpeza de órfãos.
- [ ] Trocar Undo/Redo de 35 cópias completas por patches reversíveis (sem duplicar blobs).
- [ ] Implementar a pilha fixa de **5 camadas** (`L0`–`L4`), painel completo de camadas (mostrar/ocultar, travar, opacidade, reordenar, enviar para trás/frente/topo/fundo).
- [ ] Remover CSS `zoom` e `field-sizing: content`; adicionar 8 alças de resize + snap em ambos os centros (`X` e `Y` da página) + snapping durante o arraste.
- [ ] Fatiar gradualmente `App.tsx` e `RightInspector.tsx` em hooks/slices modulares (`store/` + `components/studio/`).

### Onda 2 — Zonas, Tabelas & Fluxo Word Multipágina
- [ ] Adicionar suporte a **Carta (US Letter)** e **margens configuráveis** (incluindo visualização da área segura de impressão).
- [ ] **Cabeçalho e rodapé automáticos** com tokens dinâmicos (`{nome}`, `{sistema}`, `{pagina}`, `{totalPaginas}`, `{data}`).
- [ ] Modo **`word-flow`** por página (blocos `canGrow`, `keepTogether` e quebra automática para nova página com `backgroundContinuationHash`).
- [ ] Aprimorar zonas/widgets: texto rico leve, listas repetíveis (`repeater`) reordenáveis, marcadores/bolinhas e caixas com `stepLabels`, tabela com cabeçalho fixo e **rodapé de auto-soma no modelo de dados**.
- [ ] Sinalização visual clara quando um bloco fixo estiver com texto cortado (*overflow indicator* no `L4`, nunca escondido em `overflow-y-auto` silencioso).

### Onda 3 — Motor de Fórmulas & Formatação Condicional (Lado Excel)
- [ ] Implementar tokenizer + parser AST seguro (`src/core/formula/`), funções PT-BR/EN e suporte a dados SWADE (`d4`–`d12+2`).
- [ ] Implementar grafo DAG com **detecção de referência circular** e recálculo incremental.
- [ ] Implementar **Formatação Condicional** declarativa (cor, fundo, borda, negrito, badge).
- [ ] Criar **Construtor Visual de Fórmulas** para leigos (chips clicáveis, receitas em 1 clique, prévia ao vivo, sobrescrita manual opcional).
- [ ] Migrar os auto-cálculos hard-coded de `App.tsx` (SWADE, D&D 3.5/5e/2024, Tormenta20, PF2e, CoC 7e) para fórmulas explícitas nos presets.

### Onda 4 — Estúdio Visual (Estampas, Figurinhas, Beiradas & Desenho Livre)
- [ ] Arraste, escala, rotação, espelhamento X/Y e opacidade de **figurinhas/adesivos e estampas diretamente no canvas** (com cadeado e camadas).
- [ ] Sistema de **beiradas/molduras 9-slice** (`TL/TR/BL/BR` + `edge-h`/`edge-v` repetíveis) e suporte aos kits em `assets/kits/<id>/`.
- [ ] **Camada de desenho livre vetorial** (`FreehandStrokeV2`) sobre a página inteira (caneta, marca-texto, borracha, pressão quando disponível, suavização Bézier).
- [ ] **Upload de arte do usuário** com compressão/redimensionamento automático (WebP/JPEG), preservação de alfa em stickers e painel de uso de espaço.
- [ ] Produzir/integrar o **primeiro lote de 5 kits completos** (ex.: *Padrão Limpo*, *Floresta Élfica* — validado com o `Forja-2024`, *Pergaminho Medieval*, *Horror Gótico*, *Sci-Fi Blueprint*), expandindo depois para os demais presets da seção 5.5.

### Onda 5 — Exportação PDF Híbrida Fiel & Biblioteca de Templates
- [ ] Criar camada intermediária **`SheetRenderIR`** unificando PDF (`jsPDF`), SVG e PNG 2×/3× (zero divergência!).
- [ ] Embutir **fontes locais `.ttf` com suporte PT-BR completo** no `jsPDF` (subset sob demanda) + fallback `pdfSafe` WinAnsi.
- [ ] Implementar deduplicação de fundos/stickers por alias no `jsPDF` (padrão `'forja-theme-bg'`), proteção legível do rodapé sobre arte e perfis de saída (`fidelity`, `ink_saver`, `blank_pencil`, `paper_override`).
- [ ] Empacotamento **`.zip`** (`fflate`) para exportação de múltiplas páginas PNG/SVG e pacote **`.forjatpl`** (template + assets deduplicados + thumbnail + meta).
- [ ] Melhorar prévias da galeria de templates com miniaturas fiéis (formas reais, cores, selo de tema).

### Onda 6 — Polimento Mobile-First & Desktop Pro
- [ ] Implementar `pinch-to-zoom`, pan com 2 dedos, rotação touch e **bottom sheets** recolhíveis no celular (`< 1024 px`).
- [ ] Adicionar réguas `mm/cm`, paleta rápida `Ctrl+K`, agrupamento (`Ctrl+G`) e guias de sangria/corte no PC.
- [ ] Toggle de **acessibilidade** (*fonte de leitura fácil*, escala de UI, alto contraste, redução de movimento — espelhando os `data-a11y-*` do `Forja-2024`).
- [ ] Auditoria de performance em celular básico (abertura, digitação, drag de sticker com 5+ imagens, export PDF de 4 páginas) e testes de fumaça nos wrappers Android/Windows.

---

## 8. Checklist de Testes & Validação Contínua

### 8.1. Testes Unitários (Vitest)
- [ ] **`units.ts`:** conversão `mm ↔ pt ↔ px`, dimensões `a5/a4/letter/a3` retrato/paisagem.
- [ ] **`formula/`:** precedência de operadores, vírgula/ponto PT-BR, dados SWADE (`d4`..`d12+2`), funções (`MIN`, `MAX`, `SOMA`, `PISO`, `SE`, `MOD_D20`, `SINAL`), `manualOverride`, **ciclos diretos e indiretos (`A→B→C→A`)**, `#DIV_ZERO`, `#CAMPO_AUSENTE`, `#TIPO`, XSS/ausência de `eval`.
- [ ] **`conditionalFormat`:** aplicação por prioridade e combinação de regras.
- [ ] **`migrations/`:** `v1 → v2` preservando posições proporcionais, travas, temas, artes e presets existentes; validação estrita rejeitando JSON corrompido, URLs perigosas e enums inválidos.
- [ ] **`storage/`:** deduplicação por SHA-256, `refCount` e coleta de assets órfãos.
- [ ] **`pdf/`:** assinatura `%PDF-`, embutimento único de imagem de fundo repetida entre páginas, respeito a `marginsMm` e `safeContentInsetMm`, acentuação PT-BR (`á ã ç º ª —`), quebra `(cont.)` de texto gigante.

### 8.2. Testes E2E (Playwright — Desktop `1280×800` e Mobile `360×740` / `390×844`)
- [ ] Edição básica + Undo/Redo (100+ ações sem explosão de memória) + recarga offline (PWA ativo sem rede).
- [ ] Separação de eixos: trocar UI para Escuro **não altera** cor do papel da ficha; `ink_saver` atua **somente** no PDF/impressão.
- [ ] Manipulação de camadas: travar `L1`/`L3` impede seleção/arraste acidental e deixa clicar em `L2` por baixo.
- [ ] Fluxo Word: adicionar 20 itens numa lista repetível gera automaticamente página 2 com cabeçalho/rodapé e fundo de continuação.
- [ ] Fórmulas ao vivo: alterar atributo atualiza derivado, perícia, formatação condicional e rodapé de tabela; ciclo exibe `#CICLO` sem travar.
- [ ] Estúdio visual: inserir sticker RGBA, arrastar/rotacionar/espelhar/opacidade no canvas desktop e mobile sem sair dos limites ou cobrir botões.
- [ ] Zero overflow horizontal em `360 px` e `768 px`; `Escape` fecha todos os modais e bottom sheets.
- [ ] Importação/exportação de `.forjatpl`, backup completo e `.zip` de múltiplas páginas.

### 8.3. Fidelidade Visual & Orçamento de Performance
- [ ] Comparação visual (snapshot/inspeção) entre **tela ↔ SVG ↔ PNG ↔ PDF** para A4, Carta e Meio A4 (2× em A4) verificando desvio máximo `≤ 0,5 mm` e zero corte de acentos.
- [ ] **Verificação de kits de arte:** retângulo central `12%–88% × 12%–85%` realmente vazio; alfa real nos `corner-*.webp` e `stickers`; zero texto embutido; peso total de 1 kit padrão ≤ `~450 KB`.
- [ ] **Metas de fluidez (celular intermediário):**
  - Salvamento debounced em IndexedDB: `< 50 ms` por commit de documento (sem regravar blobs).
  - Arraste de zona/sticker no canvas: estável perto de `60 fps` (sem re-render da árvore inteira).
  - Exportação de PDF 4 páginas com skin aquarela + stickers: `< 3 s` e tamanho típico `≤ 1,5 MB` (com deduplicação de fundo).
  - App offline carrega do cache em `< 1,5 s` após primeira visita.

---

*Este documento consolida a visão de produto e arquitetura do **Forja de Fichas RPG** tendo o **Forja-2024** como referência visual e de engenharia de PDF. Nenhuma linha de código de produção foi alterada na criação deste guia.*
