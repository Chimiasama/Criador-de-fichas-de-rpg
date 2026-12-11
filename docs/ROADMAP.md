# Roadmap de Evolução — Forja de Fichas RPG

Este roadmap reúne todas as melhorias nativas do **Forja de Fichas RPG** — sempre **100% offline, manual e sem uso de IA**.

---

## Fase 1 — Precisão do Editor & Fluxo de Diagramação
- [x] Estrutura base modular com zonas geométricas, grade `8px`, temas de papel e formatos físicos (`Meio A4 / A5`, `A4`, `A3`).
- [x] **Desfazer / Refazer (`Ctrl+Z` / `Ctrl+Y`)**: Histórico local de alterações por sessão (mover, redimensionar, editar blocos e estilos).
- [x] **Guias Magnéticas Inteligentes & Alinhamento Rápido**: Linhas-guia ao arrastar zonas alinhando bordas e centros com zonas vizinhas, além de botões de alinhamento na página.
- [x] **Travar Zona (Cadeado) e Copiar/Colar Estilo**: Bloqueio de posição/tamanho para evitar arrastes acidentais no celular e cópia rápida de aparência entre zonas.
- [x] **Mover Zona entre Páginas**: Envio direto de qualquer zona para outra página da mesma ficha (*Enviar para Página 2*, etc.).

---

## Fase 2 — Impressão Física, Papelaria & Portabilidade
- [x] **Modo "Imprimir em Branco" (Ficha Virgem)**: Geração de PDF/impressão mantendo rótulos, tabelas e caixas vazias para preenchimento à mão com lápis na mesa.
- [x] **Texto Livre Pautado / Pontilhado**: Suporte a linhas de caderno e grade pontilhada no bloco de anotações para escrita física pós-impressão.
- [x] **Exportação de Imagem PNG / SVG Offline**: Renderização vetorial e rasterizada da página atual diretamente no navegador, sem depender do diálogo de impressão.
- [x] **Backup Completo (`.json`)**: Exportação e restauração de todas as fichas e modelos pessoais em um único arquivo portátil.

---

## Fase 3 — Formas Geométricas, Novos Blocos & Iconografia RPG
- [x] **Novas Formas de Zona**: **Octógono**, **Escudo Heráldico** e **Círculo Duplo** (ideal para CA, Aparar, Resistência e destaques).
- [x] **Bloco de Poderes & Magias Estruturados**: Lista própria com *Nome, Custo (PP/Círculo), Alcance, Duração e Efeito*.
- [x] **Bloco de Munição, Usos & Carga**: Caixinhas riscáveis clicáveis (balas, flechas, cargas diárias) com peso opcional e total de carga.
- [x] **Bloco Divisor / Faixa Ornamental**: Separadores horizontais (`simples`, `dupla`, `ornamentada`, `tracejada`) com título opcional.
- [x] **Ícones Vetoriais de RPG Próprios**: Dados poliédricos (`d4`, `d6`, `d8`, `d10`, `d12`, `d20`), espadas cruzadas, escudo heráldico, gota de sangue, projétil e estrela.

---

## Fase 4 — Regras Automáticas, Modelos do Usuário & Novos Sistemas Nativos
- [x] **Meus Modelos Reutilizáveis**: Salvar qualquer ficha criada como modelo pessoal na galeria para gerar novos personagens em 1 clique.
- [x] **Cálculos Automáticos Expandidos**:
  - **SWADE**: cálculo automático de *Aparar*, *Resistência* e *Limite de Carga* (pela *Força*), além de modelo nativo de **Aliado / Veículo / Nave**.
  - **D&D 3.5 / 5e / Tormenta20**: sincronização automática dos modificadores de atributos vinculados nas perícias.
- [x] **Novos Sistemas e Formatos Nativos**: **3DeT Victory**, **Tormenta20**, **OSR / Old Dragon 2 Meio A4**, **Storyteller / Vampiro** e **Ficha Panorâmica A3 Paisagem**.

---

## Fase 5 — Diagramação em Lote, Cantoneiras, Páginas & Escala Local
- [x] **Multisseleção, Teclado & Copiar/Colar Zona Inteira**: Selecionar várias zonas (`Shift + Clique`), mover em grupo (arraste ou setas do teclado `1px`/`8px`), distribuir/alinhar entre si, apagar (`Delete`), duplicar (`Ctrl+D`) e copiar/colar zonas inteiras (`Ctrl+C`/`Ctrl+V`) entre páginas e fichas.
- [x] **Escala Individual por Zona**: Controle de zoom próprio (`72%–115%`) por zona e botão de **Compactar Conteúdo** direto no alerta de corte de impressão.
- [x] **Gestão Completa de Páginas**: Renomear página diretamente na aba, reordenar páginas (`<` / `>`) e duplicar páginas inteiras.
- [x] **Cantoneiras & Molduras Ornamentais**: Adornos de canto configuráveis por zona (`Clássica Grimório`, `Dossiê`, `Tech`) e ajuste de **zoom/enquadramento de retrato**.

---

## Fase 6 — Imposição Física de Papel, Exportação Vetorial Completa & Avanços SWADE
- [x] **Imposição de Impressão em A4**: Modos nativos **"2× Meio A4 na mesma folha A4"** (lado a lado com linha de corte) e **"4 Cartões de Encontro por A4"** (grade `2×2` com guias de recorte).
- [x] **Fidelidade Total no Exportador SVG/PNG**: Renderização vetorial de ícones RPG, cantoneiras e fundos pontilhados no SVG/PNG, além de exportação de todas as páginas.
- [x] **Bloco de Avanços SWADE & Somatório Automático em Tabelas**: Progressão por Posto (*Novato* a *Lendário*) clicável para SWADE e cálculo automático de totais de *Peso* / *Valor* em tabelas de equipamentos.
