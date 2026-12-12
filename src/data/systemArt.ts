// Original ink illustrations. The shared frame leaves room for printing at small sizes.
const plate = (color: string, drawing: string) => `
  <circle cx="50" cy="50" r="45" fill="#fcf5df" stroke="${color}" stroke-width="1.5"/>
  <circle cx="50" cy="50" r="40" fill="none" stroke="${color}" stroke-width=".6" stroke-dasharray="1 3"/>
  <g fill="none" stroke="${color}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${drawing}</g>
  <path d="M50 2l3 3-3 3-3-3zM50 92l3 3-3 3-3-3z" fill="${color}"/>
`;

export const systemArt = [
  ['frontier', 'Locomotiva da fronteira', 'SWADE', plate('#783c25',
    '<path d="M16 66h68M23 62V45h19v17M27 49h10v8H27zM42 52h30v10M49 52V39h9v13M72 60l10 8M18 45h27M52 35q-8-7 2-12m7 12q10-8 18-6"/><circle cx="34" cy="66" r="8"/><circle cx="57" cy="66" r="7"/><circle cx="72" cy="66" r="5"/><path d="M24 79h53"/>')],
  ['saddle', 'Sela de estrada', 'SWADE', plate('#83552a',
    '<path d="M22 47q12-15 22-1h18q5-13 14-10l5 9-9 12H37L22 47zM36 58l-9 14m39-14l9 14M26 73h12m26 0h14M47 57l-2 17h11l-2-17M19 32h62M18 81h64"/>')],
  ['vault', 'Portão da masmorra', 'D&D 3.5', plate('#62503b',
    '<path d="M22 77V44a28 28 0 0 1 56 0v33M30 76V44a20 20 0 0 1 40 0v32M39 76V35m11 41V26m11 50V35M31 51h38m-38 12h38M18 77h64M23 32l7 4m6-18 4 8m24-8-4 8m17 6-7 4"/>')],
  ['watchtower', 'Torre da companhia', 'D&D 5e 2014', plate('#37556a',
    '<path d="M19 73h63M29 73l4-32h34l4 32M30 41V30h7v5h8v-5h9v5h9v-5h7v11M44 73V60a6 6 0 0 1 12 0v13M50 30V16l18 5-18 4M18 67l10-9m55 9-11-9"/>')],
  ['dragonstar', 'Dragão da estrela', 'D&D 5e 2024', plate('#922d37',
    '<path d="M21 65q8 14 23 9 13-5 11-22-1-11 13-15l7-10-12 4-4-9-5 13-9 4q-8 5-5 17 3 10-8 11l-11-2zM45 43q-20-2-23-24 17 6 25 17m7 16q15 5 25-1M75 58l4 7 7 2-7 3-4 7-3-7-7-3 7-2z"/><circle cx="64" cy="38" r="1"/>')],
  ['stormgate', 'Portal da tormenta', 'Tormenta20', plate('#9b303b',
    '<path d="M18 76h64M26 75V38l12-12 8 11m28 38V38L62 26l-8 11M35 75V43l15-13 15 13v32M50 39l-8 17h8l-4 14 14-19h-9l5-12M17 50l6 4m60-4-6 4"/>')],
  ['impact', 'Impacto em três quadros', '3DeT Victory', plate('#982854',
    '<path d="M27 33l13 7L50 19l8 18 19-8-8 17 17 8-19 6 4 17-16-7-10 14-5-17-19 3 9-14-14-10 18-2zM36 52l9-4 7 8 12-12M20 32l-5-6m64 43 7 6M24 77l-6 7"/>')],
  ['lantern', 'Lanterna e labirinto', 'Old Dragon 2', plate('#6c6d36',
    '<path d="M25 24h49v53H25V24zM25 66h8V36h29V24m-9 52V63h13V47M40 50h15v17H40zM43 50v-4a4 4 0 0 1 8 0v4M44 60l4-6 3 6M36 68h23"/>')],
  ['nocturne', 'Vitral da noite', 'Vampiro V5', plate('#811e3d',
    '<path d="M25 75V42q0-15 25-26 25 11 25 26v33zM32 69V43q0-12 18-20 18 8 18 20v26zM50 23v46m-18-9h36M43 46q0-6 7-14 7 8 7 14a7 7 0 0 1-14 0zM20 76h60"/>')],
  ['investigation', 'Dossiê do investigador', 'Cthulhu', plate('#415648',
    '<path d="M21 29h24l7 7h27v38H21zM21 45h58M30 54h18m-18 8h13M63 62l12 14"/><circle cx="55" cy="55" r="11"/><path d="M49 55q6-7 12 0-6 7-12 0zM55 53v4"/>')],
  ['constellation', 'Constelação de aspectos', 'Fate', plate('#315e72',
    '<path d="M26 54l15-23 17 11 17-7-4 31-25 3-20-15M41 31l5 38m12-27 13 24M21 27l3 5-3 5-3-5zM79 52l4 5-4 5-4-5z"/><circle cx="41" cy="31" r="4"/><circle cx="58" cy="42" r="4"/><circle cx="26" cy="54" r="4"/><circle cx="46" cy="69" r="4"/><circle cx="71" cy="66" r="4"/>')],
  ['gaslight', 'Lampião e telhados', 'Blades', plate('#73532a',
    '<path d="M16 75h68M18 68l13-13 15 13 12-19 24 19v7M24 61V50h6m42 11V45h7M30 75v-7m38 7v-7M50 72V32m0 3h-9l-3-10 7-7 7 7-3 10M38 25h14M42 39l-5 5m14-6 4 6"/>')],
  ['neon', 'Terminal de rua', 'Cyberpunk RED', plate('#16717a',
    '<path d="M20 27h60v39H20zM25 32h50v28H25zM44 67v8m12-8v8M33 76h34M28 47h12l5-10 7 17 5-7h15M30 18h10m23 0h7M84 35v18M15 40v15"/>')],
  ['wayfinder', 'Astrolábio do explorador', 'Pathfinder 2e', plate('#915627',
    '<circle cx="50" cy="51" r="27"/><circle cx="50" cy="51" r="18"/><path d="M23 51h54M50 24v54M36 67l8-22 21-11-8 22zM34 32l31 34M47 19h6M80 48v6M20 48v6"/>')],
  ['worldgate', 'Mapa além da muralha', 'Dungeon World', plate('#3d674b',
    '<path d="M18 71h64M22 66l17-24 10 13 12-25 21 36M33 51l6 2 3-6m14-7 5 3 6-4M26 70q9-13 20-8 12 6 18-4M24 32v9m-5-4h10M72 22v9m-5-4h10"/>')],
] as const;
