import { systemArt } from './systemArt';
// Original artwork designed for Forja de Fichas.
const ink = '#372b26';
const path = (d: string) => `<path fill="${ink}" d="${d}"/>`;
const head = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/>`;

export const artLibrary = [
  ...systemArt,
  ['hominid', 'Hominídea', 'Lobisomem', head(51, 18, 7) + path('M43 27Q51 24 59 27L65 50L62 62H58L60 43L57 54L59 88H53L50 65L47 88H41L44 53L41 44L40 62H35L37 42Z')],
  ['glabro', 'Glabro', 'Lobisomem', head(52, 15, 9) + path('M43 25L34 29L26 41L23 64L30 68L35 59L39 43L41 57L37 86L46 89L52 66L55 88H65L63 55L66 42L70 58L76 67L83 62L76 36L64 25Z')],
  ['crinos', 'Crinos', 'Lobisomem', path('M39 24L40 8L49 15L56 6L61 19L70 22L66 29L58 29L69 34L80 50L89 58L94 72L86 68L82 62L82 73L75 65L71 51L62 43L63 55L68 69L63 81L71 88H57L54 79L59 67L50 59L43 69L44 80L48 88H34L32 78L35 65L39 48L31 57L26 72L20 78L21 68L16 75L13 70L22 53L29 35Z')],
  ['hispo', 'Hispo', 'Lobisomem', path('M8 61L3 56L17 57L27 43L41 36L57 41L66 31L70 17L75 27L83 19L83 33L97 41L95 49L84 51L78 64L78 81L86 87H73L69 79L68 66L58 67L55 84L62 88H48L45 78L46 64L31 66L22 79L25 88H13L12 80L19 69L19 62Z')],
  ['lupus', 'Lupina', 'Lobisomem', path('M9 69L2 60L15 64L28 54L41 53L53 55L65 48L69 35L74 44L79 38L81 49L93 53L91 58L81 61L75 68L77 83L82 88H72L68 84L66 71L52 71L49 85L54 88H45L42 83L43 71L31 70L24 79L25 88H17L16 81L20 73Z')],
  ['claws', 'Rasgo de garras', 'Lobisomem', path('M44 5Q24 44 8 89L21 78Q31 55 54 6ZM65 8Q50 37 32 91L44 83Q52 57 75 10ZM89 12Q67 51 57 94L69 82Q80 48 97 15Z')],
  ['paw', 'Pegada de lobo', 'Lobisomem', head(24, 41, 10) + head(39, 28, 10) + head(61, 28, 10) + head(77, 41, 10) + path('M29 68Q33 63 41 53Q50 44 59 53L72 68Q80 89 54 82Q49 79 44 82Q22 87 29 68Z')],
  ['wolf', 'Cabeça de lobo', 'Lobisomem', path('M17 10L40 28L50 24L60 28L83 10L79 44L85 51L70 68L56 88H44L30 68L15 51L21 44ZM27 46L39 53L42 49L32 44ZM73 46L68 44L58 49L61 53Z')],
  ['heraldry', 'Escudo com louros', 'Fantasia', path('M32 22L50 16L68 22V45Q67 63 50 72Q33 63 32 45ZM16 32Q1 70 37 86L40 81Q18 67 16 32ZM84 32Q99 70 63 86L60 81Q82 67 84 32Z')],
  ['compass', 'Rosa dos ventos', 'Viagem', path('M50 7L59 40L91 50L59 59L50 93L41 59L9 50L41 40ZM50 26L47 47L26 50L47 53L50 74L53 53L74 50L53 47Z')],
  ['archive', 'Selo de arquivo', 'Investigação', '<g fill="none" stroke="#762f29" stroke-width="4"><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="27"/><path d="M32 48H68M36 58H64M40 38H60"/></g>'],
  ['circuit', 'Circuito em trilhas', 'Tecnologia', '<g fill="none" stroke="#206671" stroke-width="4"><path d="M10 23H40L56 39H88M10 42H36L58 64H88M10 64H31L49 82H88"/><circle cx="88" cy="39" r="4"/><circle cx="88" cy="64" r="4"/></g>'],
] as const;

const images = new Map<string, string>(artLibrary.map(([id, , , drawing]) => [
  id, 'data:image/svg+xml;base64,' + btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${drawing}</svg>`),
]));

export function libraryImage(id?: string): string | undefined {
  return id ? images.get(id) : undefined;
}
