# Documentação Técnica — Forja de Fichas RPG

## 1. Propósito e Visão Geral do Produto

O **Forja de Fichas RPG** é um estúdio modular de criação, edição e uso de fichas de RPG de mesa projetado para operar **100% de forma local, manual e offline** no navegador — sem dependências de backend em nuvem, sem contas obrigatórias e sem uso de Inteligência Artificial em tempo de execução.

A proposta central resolve duas necessidades comuns entre jogadores e mestres de RPG:
1. **Liberdade geométrica e modular na página**: em vez de formulários rígidos ou grades fixas, o usuário trabalha com **zonas posicionáveis e redimensionáveis** em múltiplos formatos geométricos (colunas, quadrados, círculos, círculos duplos, hexágonos, octógonos, losangos, escudos heráldicos, faixas e arcos) e insere livremente dentro delas texto (liso, pautado ou pontilhado), tabelas, atributos, perícias, poderes, munição/carga, divisores ornamentais, marcadores, relógios circulares, imagens locais, ícones vetoriais de RPG e desenhos à mão livre.
2. **Modelos nativos pré-estruturados e reutilizáveis**: o aplicativo traz **14 modelos nativos completos** prontos para uso imediato — com destaque para **Savage Worlds Edição Aventura (SWADE)**, **SWADE Aliado/Veículo**, **D&D 3.0 / 3.5 (OGL SRD)**, **Tormenta20**, **3DeT Victory**, **OSR / Old Dragon 2 (Meio A4)** e **Storyteller / Vampiro** — além de modelos pessoais salvos pelo próprio usuário e snippets combináveis.

---

## 2. Arquitetura e Stack Tecnológica

O projeto é uma **Single Page Application (SPA)** construída com foco em leveza, tipagem estrita e persistência inteiramente no cliente:

| Camada | Tecnologia / Versão | Papel no Sistema |
| :--- | :--- | :--- |
| **Interface (UI)** | React `19.0.1` + TypeScript `7.0.2` | Componentização modular, estado reativo e tipagem estrita do esquema de fichas (`SheetDocument`). |
| **Bundler / Dev** | Vite `8.3.0` + `@vitejs/plugin-react` | Compilação rápida e empacotamento estático offline-ready. |
| **Estilização** | Tailwind CSS `4.3.3` (`@tailwindcss/vite`) | Layout utilitário, tema do estúdio e folha de estilos `@media print` dedicada. |
| **Iconografia** | `lucide-react` `0.546.0` | Ícones de interface do editor e biblioteca de brasões/emblemas vetoriais de RPG. |
| **Desenho Livre** | HTML5 `<canvas>` (API 2D nativa) | Quadro de esboço à mão livre com exportação instantânea para PNG Data URL (`canvas.toDataURL`). |
| **Imagens Locais** | `FileReader` API (`readAsDataURL`) | Upload offline de retratos e ilustrações em Base64 diretamente dentro do JSON da ficha. |
| **Persistência** | `window.localStorage` + Blob JSON | Salvamento automático local, **Meus Modelos**, e exportação/backup portátil completo em `.json`. |
| **Impressão / Imagem** | `@media print` + Exportador SVG/PNG | Impressão física (`Meio A4`, `A4`, `A3`), modo **Em Branco (Lápis)** e exportação vetorial `SVG` / `PNG 2x` offline. |

*(Nota: o `package.json` mantém pacotes padrão do ambiente base como `express` e `@google/genai`, porém o aplicativo **não** realiza chamadas de rede nem invoca APIs de IA em nenhuma etapa.)*

---

## 3. Tipografia e Fontes Utilizadas

As fontes são carregadas via Google Fonts no `/index.html` e aplicadas por classes utilitárias em `/src/index.css`:

1. **`Outfit`** (`400, 500, 600, 700`) — Classe `.font-display`
   - **Uso**: Títulos da interface do estúdio (`Forja de Fichas`), cabeçalhos de modais e estilo tipográfico **"Moderna"** das zonas da ficha.
2. **`Plus Jakarta Sans`** (`400, 500, 600, 700`) — Fonte padrão do `body`
   - **Uso**: Controles do estúdio, listas de perícias, descrições de vantagens/traços, tabelas e leitura contínua em tamanhos de `11px` a `14px`.
3. **`Fraunces`** (`500, 600, 700`, com eixo óptico) — Classe `.font-editorial`
   - **Uso**: Estilo tipográfico **"Clássica"** dos cabeçalhos de zonas das fichas (padrão em **SWADE**, **D&D 3.5 OGL**, **Chamado de Cthulhu 7e** e **Blades in the Dark**), evocando manuais editoriais e livros impressos.
4. **`JetBrains Mono`** (`400, 500, 600, 700`) — Classe `.font-mono-tabular`
   - **Configuração especial**: `font-variant-numeric: tabular-nums` para garantir alinhamento vertical exato de números, modificadores (`+4`, `-2`), notação de dados (`d4`–`d12+2`), porcentagens (`1/2`, `1/5`) e coordenadas (`X`, `Y`, `W`, `H`).
   - **Uso**: Valores numéricos em todo o sistema e estilo tipográfico **"Técnica"** (padrão no tema **Cyberpunk RED**).

---

## 4. Sistema Visual, Temas de Papel e Cores

O estúdio adota uma estética de **mesa de cartografia / estúdio editorial** seguindo disciplina de contraste **60-30-10**:
- **60% Fundo Neutro de Estúdio**: `#EDEAE2` (pedra clara quente) que destaca a folha A4 central sem competir visualmente com ela.
- **30% Painéis Estruturais**: `#F7F5F0` e `#FFFFFF` com bordas finas (`border-stone-300/80`).
- **10% Cor de Destaque**: Terracota/Tinta Carmim (`#B43E2B`) para ações primárias, seleções ativas e marcadores preenchidos.

### Temas de Papel da Ficha (`PAPER_THEMES` em `/src/data/presets/themes.ts`)

Cada ficha pode alternar instantaneamente entre **5 paletas de papel**, que atualizam o fundo da página e reestilizam automaticamente as cores padrão das zonas:

| ID | Nome | Fundo da Página | Fundo da Zona | Borda | Texto | Destaque |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `parchment` | Pergaminho Clássico | `#F9F5EB` | `#FFFDF8` | `#8B7355` | `#292218` | `#9A3412` |
| `crisp` | Papel Técnico Branco | `#FFFFFF` | `#FAFAFA` | `#27272A` | `#18181B` | `#B43E2B` |
| `dossier` | Dossiê Investigativo | `#F1EDE1` | `#F8F5EC` | `#44403C` | `#1C1917` | `#1E3A5F` |
| `obsidian` | Obsidiana Noturna | `#16181D` | `#1E222A` | `#4C566A` | `#ECEFF4` | `#D97706` |
| `cyber` | Terminal Brutalista | `#121215` | `#1A1A1F` | `#EF4444` | `#F4F4F5` | `#EF4444` |

Além disso, qualquer zona individual pode sobrescrever sua própria cor de fundo, cor de borda, cor de texto, estilo de borda (`solid`, `dashed`, `double`, `none`), espessura (`0` a `6px`) e visibilidade do cabeçalho.

---

## 5. Sistema de Layout, Coordenadas e Formatos Geométricos

### 5.1. Formatos Físicos de Papel (`A5`, `A4`, `A3`), Zero Rolagem e Zoom Responsivo
- **Formatos Físicos Configuráveis (`src/utils/paper.ts`)**:
  - **Meio A4 (A5 · `148 × 210 mm`)**: Ficha compacta (`0.704×` proporcional ao A4 no modo proporcional, reduzindo fontes, bordas e blocos na mesma proporção) ou área nativa `559 × 794 px`.
  - **A4 Padrão (`210 × 297 mm`)**: Dimensão canônica base (`794 × 1123 px` a 96 DPI).
  - **A3 Grande (`297 × 420 mm`)**: Ficha expandida (`1.414×` proporcional no modo proporcional) ou área livre `1123 × 1587 px` para acomodar mais blocos na mesma folha.
  - Suporte a orientação **Retrato** ou **Paisagem** e controle de **Escala do Texto / Conteúdo** (`75%` a `125%`) por documento.
- **Zero Rolagem Oculta (Fidelidade 100% Impressa)**:
  - Nenhuma zona utiliza barra de rolagem interna (`overflow-y-auto`): todo o conteúdo visível na tela cabe integralmente na folha física exportada em PDF.
  - No **Modo Edição**, um detector via `ResizeObserver` alerta automaticamente caso o conteúdo ultrapasse os limites de uma zona (`Corte na impressão (+Xpx) · Ajustar`), permitindo expandir a caixa com um clique ou mover excedentes para outra página da ficha.
- **Zoom na Tela**: O fator de escala da visualização se adapta automaticamente à largura da janela (de `35%` em smartphones até `110%` em monitores largos), com botões `-`, `+` e **Ajustar**.
- **Grade, Guias Magnéticas e Precisão do Editor**:
  - Grade visual opcional de `24 × 24 px` com *snap-to-grid* configurável em passos de `8 px`.
  - **Guias Magnéticas Inteligentes**: linhas-guia pontilhadas ao arrastar para alinhar bordas e centros com zonas vizinhas e com o centro da folha.
  - **Desfazer / Refazer (`Ctrl+Z` / `Ctrl+Y`)**, **Multisseleção (`Shift+Clique`)** com movimentação por setas (`1px` ou `8px`), alinhamento/distribuição em grupo, **Copiar/Colar zonas (`Ctrl+C`/`Ctrl+V`)**, **Cadeado por Zona**, **Escala Individual por Zona (`72%–115%`)**, **Cantoneiras Ornamentais** e gestão de páginas (renomear, reordenar e duplicar).

### 5.2. Responsividade e Fluxo em Dois Modos
O aplicativo opera em dois modos distintos:
- **Modo Ficha (`play`)**: Oculta os painéis laterais de construção para foco total na leitura, preenchimento de campos, marcação de contadores e rolagem de dados local. Em telas menores que `1024px` (celulares/tablets), o aplicativo inicia automaticamente neste modo para evitar compressão da área útil.
- **Modo Edição (`edit`)**:
  - Em **Desktop (`>= 1024px`)**: Layout de 3 colunas (`LeftToolbox 272px` | `SheetCanvas flex-1` | `RightInspector 272px`).
  - Em **Mobile / Tablet (`< 1024px`)**: Os painéis esquerdo (**Zonas / Blocos**) e direito (**Estilo**) abrem como gavetas deslizantes sobrepostas (*slide-over drawers*), preservando `100%` da largura da tela para a ficha e evitando sobreposição de menus.

### 5.3. Formas Geométricas de Zonas (`ZoneShape` em `/src/components/canvas/ZoneContainer.tsx`)
Cada zona (`SheetZone`) suporta **10 formatos** intercambiáveis a qualquer momento pelo Inspetor:

1. **`rectangle`** (Retângulo / Coluna) — Borda CSS arredondada (`rounded-md`), ideal para listas de perícias, tabelas e históricos.
2. **`square`** (Quadrado) — Mantém proporção quadrada ao redimensionar pelo canto diagonal; ideal para blocos de resumo e status derivados.
3. **`circle`** (Círculo / Medalhão) — `rounded-full` com recorte circular e recuo interno automático (`padding + 10px`), ideal para retratos, relógios circulares, brasões e 3 medalhões na base da página.
4. **`doubleCircle`** (Círculo Duplo) — Medalhão com anel concêntrico interno desenhado por SVG, ideal para destaques como CA, Aparar e atributos centrais.
5. **`hexagon`** (Hexágono) — Contorno desenhado por `<svg viewBox="0 0 100 100">` com `vectorEffect="non-scaling-stroke"` combinado com `clip-path`.
6. **`octagon`** (Octógono) — Polígono de 8 lados simétricos para emblemas táticos e estatísticas.
7. **`diamond`** (Losango) — SVG + `clip-path` com recuo interno aumentado (`padding + 18px`) para proteger o conteúdo nos vértices.
8. **`shield`** (Escudo Heráldico) — Contorno curvo clássico em `<path>` SVG para Defesa, Resistência e brasões.
9. **`banner`** (Faixa / Cabeçalho chanfrado) — SVG + `clip-path` com cantos inferiores chanfrados, ideal para identificação no topo da folha.
10. **`arched`** (Arco) — `rounded-t-full rounded-b-lg`, ideal para retratos estilo dossiê/vitral.

### 5.4. Combos Geométricos Rápidos
No painel **Zonas**, o usuário dispõe de atalhos prontos:
- **Inserir 3 Círculos na Base**: Adiciona automaticamente três zonas circulares alinhadas no rodapé da página A4 (`x = 44, 298, 552`, `y = 902`, `198 × 198 px`).
- **Modelos de Layout da Página**:
  - *Coluna + Quadrado + 3 Círculos*
  - *Três Colunas Clássicas*
  - *Mosaico Hexágono, Losango & Arco*

---

## 6. Modelo de Dados e Blocos Modulares (`WidgetData`)

A hierarquia de dados segue a árvore:
`SheetDocument` → `pages: SheetPage[]` → `zones: SheetZone[]` → `widgets: SheetWidget[]`

Os **16 tipos de blocos (`WidgetType`)** disponíveis são:

| Tipo | Finalidade | Recursos Principais |
| :--- | :--- | :--- |
| `header` | Identificação | Campos configuráveis em grade de 3 colunas (`span` 1, 2 ou 3). |
| `attributes` | Atributos | Suporta 5 modos: `die` (SWADE `d4`–`d12+2`), `scoreMod` (D&D/T20 com cálculo automático `(valor - 10) / 2`), `percent` (CoC 7e com cálculo automático `1/2` e `1/5`), `dots` (bolinhas `0–5` estilo Blades/Storyteller) e `value` (numérico livre). |
| `skills` | Perícias | Suporta 4 modos: `die` (SWADE com seletor `+ Lista SWADE`), `ranks` (graduações + modificador sincronizado), `percent` (%) e `ladder` (escala adjetiva Fate `+0` a `+5`), com disposição em **1 ou 2 colunas**. |
| `derived` | Indicadores | Grade configurável de `1` a `4` colunas para CA, PV, PM, Movimentação, Aparar, Resistência, Limite de Carga etc. |
| `powers` | Poderes & Magias | Cartões estruturados com *Nome, Custo (PP/PM/Círculo), Alcance, Duração e Resumo de Efeito*. |
| `ammo` | Munição & Carga | Caixinhas riscáveis clicáveis (projéteis, flechas, cargas) com peso por item e cálculo automático de carga total vs. limite. |
| `advances` | Avanços & Postos | Lista de progressão SWADE (*Novato*, *Experiente*, *Veterano*, *Heroico*, *Lendário*) com caixinhas clicáveis e anotações. |
| `tracker` | Trilhas / Contadores | Linhas clicáveis com formato `box`, `circle` ou `diamond` e rótulos opcionais por passo (ex.: `-1`, `-2`, `-3`, `Incap.` e contadores de **Benesses**). |
| `clock` | Relógio Circular | SVG interativo de `4`, `6`, `8` ou `12` fatias clicáveis para avançar/reduzir progresso e botão de zerar. |
| `traits` | Traços / Vantagens | Lista expansível de itens com título, categoria e descrição multilinha (Vantagens, Complicações, Talentos, Aspectos, Cibernéticos). |
| `table` | Tabela Livre | Tabela editável com soma automática para colunas de *Peso/Kg/Carga/Valor/PO* e adição dinâmica de linhas e colunas. |
| `richtext` | Texto Livre | Área de anotações com alinhamento (`left`/`center`), tamanho (`sm`/`base`/`lg`) e estilo de papel (`plain`, `lined` pautado, `dotted` pontilhado). |
| `divider` | Divisor / Faixa | Separadores horizontais (`line`, `double`, `ornate`, `dashed`) com título central opcional. |
| `image` | Imagem / Retrato | Carregamento local via arquivo (`FileReader` Base64), alternância `cover`/`contain` e controles de **zoom e foco (X/Y)**. |
| `drawing` | Desenho Livre | Quadro HTML5 Canvas (`420px` base, altura ajustável) com caneta, borracha, 5 cores, 3 espessuras e persistência automática em PNG Data URL. |
| `icon` | Ícone / Brasão | Biblioteca com símbolos Lucide + **ícones vetoriais próprios de RPG** (`D4`–`D20`, `CrossedSwords`, `HeraldicShield`, `Droplet`, `Bullet`, `Star`), cor e tamanho em pixels. |

---

## 7. Modelos Nativos de Sistemas de RPG e Regras Embutidas

### 7.1. Savage Worlds — Edição Aventura (SWADE) — Sistema Principal
- **Atributos padrão**: `Agilidade`, `Astúcia`, `Espírito`, `Força`, `Vigor` (progressão `d4` a `d12+2`).
- **Perícias**: 5 perícias básicas pré-marcadas (`Atletismo`, `Conhecimento Geral`, `Perceber`, `Persuasão`, `Furtividade`) + perícias iniciais + dropdown **`+ Lista SWADE`** com o catálogo completo de **32 perícias do sistema** e seus atributos vinculados.
- **Estatísticas Derivadas com Cálculo Automático**:
  - `Aparar` é recalculado automaticamente pela fórmula oficial $2 + \lfloor\text{Lutar}/2\rfloor$ ao alterar a perícia *Lutar*.
  - `Resistência` atualiza sua base automaticamente pela fórmula $2 + \lfloor\text{Vigor}/2\rfloor$ (preservando o bônus de armadura entre parênteses) ao alterar *Vigor*.
  - `Limite de Carga` e blocos de `Munição & Carga` atualizam o limite em kg automaticamente ao alterar *Força*.
- **Contadores de Estado e Benesses**:
  - Trilha de **Ferimentos** (`-1`, `-2`, `-3`, `Incap.`) e **Fadiga** (`-1`, `-2`, `Incap.`).
  - Contador de **Benesses** (`0–5` fichas) e **Pontos de Poder**.
- **Motor de Dados SWADE (`src/utils/dice.ts`)**:
  - Rola o **Dado de Traço** + **Dado Selvagem (`d6`)** simultaneamente com **explosão de dados (Ases)** automática ao tirar o valor máximo do dado.
  - Aplica automaticamente a soma das penalidades ativas de **Ferimentos + Fadiga** nas rolagens de atributos e perícias.
  - Classifica o resultado em **Falha Crítica** (ambos os dados naturais `1`), **Falha**, **Sucesso (`4+`)** ou **Ampliação (`8+`)**.
  - Botão **"Gastar Benesse para Rerolar"** diretamente no painel de resultado, debitando `1` Benesse do contador da ficha.
- **Página 2 nativa e Cartão Meio A4**: Zonas dedicadas a *Poderes Arcanos & Milagres*, *Equipamento & Carga* e modelo dedicado **SWADE Aliado & Veículo (Meio A4)**.

### 7.2. Demais Sistemas e Formatos Nativos Incluídos (14 Modelos no Total)
1. **D&D 3.0 / 3.5 (OGL SRD)**: 6 atributos com sincronização automática de modificadores nas perícias, CA/PV/Iniciativa/BBA/Deslocamento, **Testes de Resistência**, ataques, talentos e **Página 2 com todas as 36 perícias da OGL 3.5**.
2. **D&D 5ª Edição (OGL SRD)**: 6 atributos sincronizados, 18 perícias com marcador de proficiência, CA/PV, rastreadores de **Testes contra Morte** e Inspiração, ataques e talentos.
3. **Tormenta20 (Básico SRD)**: 6 atributos sincronizados, PV/PM/Defesa, perícias, poderes & magias estruturados e carga em espaços.
4. **3DeT Victory**: Atributos `Poder`, `Habilidade` e `Resistência` em círculo duplo, PV/PM/PA, vantagens/desvantagens e técnicas.
5. **Ficha de Bolso Meio A4 (OSR / Old Dragon 2)**: Formato nativo `148×210 mm` compacto com atributos, CA/PV/JP, ataques e notas pautadas.
6. **Storyteller / Vampiro**: Tema *Obsidiana Noturna*, atributos em bolinhas `1–5`, Vitalidade, Força de Vontade, Humanidade, Fome/Sangue e disciplinas.
7. **Chamado de Cthulhu (7ª Edição)**: Tema *Dossiê Investigativo*, 8 características com **1/2** e **1/5**, Sanidade/Sorte/PM e perícias em `%`.
8. **Fate Core**: Aspectos, Pirâmide de Perícias (`+4` a `+1`), Façanhas, Pontos de Destino e Estresse Físico/Mental.
9. **Blades in the Dark**: Tema *Obsidiana Noturna*, 12 Ações em pontos (`0–4`), Estresse, Trauma, Dano e 3 Relógios de Progresso circulares.
10. **Cyberpunk RED**: Tema *Terminal Brutalista*, 9 Estatísticas, Blindagem (`SP`), PV, Humanidade, Cibernéticos e armamento.
11. **Ficha Panorâmica A3 Paisagem**: Folha ampla `420×297 mm` em 3 colunas com espaço dedicado a mapa tático/desenho, histórico e inventário.
12. **Modelo Livre (Zonas Geométricas)**: Folha modular com coluna esquerda, quadrado superior direito, área central de desenho/notas e 3 círculos inferiores.

Além dos modelos completos e da função **"Salvar Ficha como Modelo"** (**Meus Modelos**), o painel **Sistemas** (`src/data/snippets.ts`) permite injetar blocos avulsos de qualquer sistema em fichas híbridas.

---

## 8. Persistência Offline, Portabilidade, Imagem e Impressão

- **Armazenamento Local (`src/utils/storage.ts`)**: Toda alteração nas fichas e nos modelos pessoais é gravada automaticamente em `localStorage` (`forja_fichas_rpg_sheets_v3`, `forja_fichas_rpg_active_id_v3`, `forja_fichas_rpg_user_templates_v1`).
- **Exportação JSON & Backup Completo**: O usuário pode baixar qualquer ficha individual ou realizar um **Backup Completo (`.json`)** contendo todas as fichas e modelos pessoais.
- **Modo "Em Branco (Lápis)" & Exportação PNG / SVG Offline (`src/utils/exportImage.ts`)**:
  - Alterna a visualização e a impressão para modo **Ficha Virgem**, limpando valores preenchidos e mantendo rótulos, grades, pautas e caixas vazias para impressão à mão.
  - Exporta a página atual ou todas as páginas em **SVG** vetorial (com ícones RPG, cantoneiras e fundos pontilhados) ou **PNG (2x)**.
- **Impressão, Imposição em A4 e Geração de PDF**: Um contêiner oculto (`print-only-container`) injeta dinamicamente `@page` e suporta modo **Normal (1:1)**, **2× Meio A4 em A4 Paisagem** e **4 Cartões por A4 (grade 2×2 com marcas de corte)**.

---

## 9. Estrutura de Arquivos do Projeto

```text
/
├── index.html                          # Entrada HTML + carregamento das fontes Google Fonts
├── metadata.json                       # Metadados do aplicativo
├── docs/
│   ├── DOCUMENTACAO_TECNICA.md         # Este documento técnico
│   └── ROADMAP.md                      # Roadmap de evolução e status das melhorias
└── src/
    ├── index.css                       # Tailwind v4, classes tipográficas e regras @media print
    ├── main.tsx                        # Ponto de montagem React
    ├── App.tsx                         # Estado global, Undo/Redo, exportadores e regras nativas
    ├── types/
    │   └── sheet.ts                    # Tipagem de zonas (10 formas), 15 blocos, modelos e temas
    ├── utils/
    │   ├── dice.ts                     # Motor offline de dados (SWADE explosivo, d20, d100, d6)
    │   ├── exportImage.ts              # Exportador offline vetorial (SVG) e rasterizado (PNG 2x)
    │   ├── paper.ts                    # Geometria física de papel (Meio A4/A5, A4, A3 e orientação)
    │   └── storage.ts                  # Persistência local, Meus Modelos e Backup Completo JSON
    ├── data/
    │   ├── snippets.ts                 # Biblioteca de blocos prontos inseríveis por sistema
    │   └── presets/
    │       ├── index.ts                # Catálogo dos 14 modelos nativos e combos geométricos
    │       ├── themes.ts               # Definição dos 5 temas de papel e estilos padrão
    │       ├── swade.ts                # Modelo completo de Savage Worlds (SWADE) + catálogo de perícias
    │       ├── dnd35.ts                # Modelo D&D 3.0 / 3.5 OGL com 36 perícias e resistências
    │       ├── dnd5e.ts                # Modelo D&D 5e OGL com 18 perícias e testes contra morte
    │       ├── otherSystems.ts         # Modelos CoC 7e, Fate Core, Blades in the Dark, Cyberpunk RED e Livre
    │       └── extraSystems.ts         # SWADE Aliado/Veículo, 3DeT Victory, Tormenta20, OSR A5, Vampiro e A3
    └── components/
        ├── canvas/
        │   ├── SheetCanvas.tsx         # Superfície escalável com guias magnéticas e grade opcional
        │   └── ZoneContainer.tsx       # Contêiner geométrico arrastável/redimensionável (10 formas + trava)
        ├── widgets/
        │   ├── WidgetRenderer.tsx      # Despachante de 15 blocos e controles de ordenação
        │   ├── AttributesWidget.tsx    # Atributos (dado, mod, %, pontos, valor)
        │   ├── SkillsWidget.tsx        # Perícias com busca e catálogo SWADE
        │   ├── StructuredWidgets.tsx   # Identificação, Indicadores, Poderes, Munição/Carga, Traços, Tabela, Divisor e Texto
        │   ├── TrackerAndClockWidgets.tsx # Trilhas clicáveis e Relógios SVG circulares
        │   └── MediaWidgets.tsx        # Upload offline de imagem, Canvas de desenho e Ícones/Dados RPG
        └── studio/
            ├── LeftToolbox.tsx         # Painel de 10 formas, combos, 15 blocos e snippets de sistemas
            ├── RightInspector.tsx      # Inspetor de papel, alinhamento, trava, copiar estilo e propriedades
            ├── TemplateGalleryModal.tsx # Galeria de 14 modelos, Meus Modelos, backup e importador JSON
            └── DiceTrayToast.tsx       # Bandeja offline de rolagem com gasto de Benesses
```
