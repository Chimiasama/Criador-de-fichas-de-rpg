/**
 * Safe AST Formula Engine (no eval, no new Function).
 * Supports arithmetic, comparisons, logical operators, SWADE dice notation (d4..d12+2),
 * PT-BR/EN functions, Portuguese decimal commas, and DAG cycle detection (#CICLO).
 */

export type FormulaValue =
  | { kind: 'number'; value: number }
  | { kind: 'string'; value: string }
  | { kind: 'boolean'; value: boolean }
  | { kind: 'die'; sides: number; bonus: number }
  | { kind: 'error'; code: FormulaErrorCode; message: string };

export type FormulaErrorCode =
  | '#SINTAXE'
  | '#CAMPO_AUSENTE'
  | '#DIV_ZERO'
  | '#TIPO'
  | '#CICLO';

type Token =
  | { type: 'number'; value: number }
  | { type: 'string'; value: string }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' }
  | { type: 'eof' };

export type AstNode =
  | { type: 'number'; value: number }
  | { type: 'string'; value: string }
  | { type: 'boolean'; value: boolean }
  | { type: 'ref'; name: string }
  | { type: 'die'; sides: number; bonus: number }
  | { type: 'unary'; op: string; arg: AstNode }
  | { type: 'binary'; op: string; left: AstNode; right: AstNode }
  | { type: 'call'; name: string; args: AstNode[] };

export function normalizeKey(raw: string): string {
  return raw
    .trim()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase();
}

const DIE_RE = /^d(4|6|8|10|12)$/i;

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === ',' || ch === ';') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }

    // Two-character operators
    const two = input.slice(i, i + 2);
    if (two === '!=' || two === '<=' || two === '>=' || two === '<>') {
      tokens.push({ type: 'op', value: two === '<>' ? '!=' : two });
      i += 2;
      continue;
    }

    if ('+-*/^%<>=!'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    // String literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      let str = '';
      while (i < input.length && input[i] !== quote) {
        str += input[i++];
      }
      if (i >= input.length) throw new Error('#SINTAXE: Texto sem aspas finais');
      i++;
      tokens.push({ type: 'string', value: str });
      continue;
    }

    // Numbers (supports PT-BR comma decimals like 1,5 ONLY when followed by digits and not inside arg lists? Use dot always; comma is arg separator!)
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(input[i + 1] ?? ''))) {
      let numStr = '';
      while (i < input.length && /[0-9.]/.test(input[i])) {
        numStr += input[i++];
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error(`#SINTAXE: Número inválido (${numStr})`);
      tokens.push({ type: 'number', value: val });
      continue;
    }

    // Identifiers (Unicode letters, digits, _, .)
    if (/[\p{L}_]/u.test(ch)) {
      let ident = '';
      while (i < input.length && /[\p{L}0-9_.]/u.test(input[i])) {
        ident += input[i++];
      }
      tokens.push({ type: 'ident', value: ident });
      continue;
    }

    throw new Error(`#SINTAXE: Caractere inesperado '${ch}'`);
  }

  tokens.push({ type: 'eof' });
  return tokens;
}

class Parser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  private peek(): Token {
    return this.tokens[this.pos] ?? { type: 'eof' };
  }

  private consume(): Token {
    return this.tokens[this.pos++] ?? { type: 'eof' };
  }

  parse(): AstNode {
    const node = this.parseOr();
    if (this.peek().type !== 'eof') {
      throw new Error('#SINTAXE: Expressão incompleta ou excesso de termos');
    }
    return node;
  }

  private parseOr(): AstNode {
    let left = this.parseAnd();
    while (true) {
      const t = this.peek();
      if (t.type === 'ident' && ['OU', 'OR'].includes(normalizeKey(t.value))) {
        this.consume();
        left = { type: 'binary', op: 'OR', left, right: this.parseAnd() };
      } else {
        break;
      }
    }
    return left;
  }

  private parseAnd(): AstNode {
    let left = this.parseComparison();
    while (true) {
      const t = this.peek();
      if (t.type === 'ident' && ['E', 'AND'].includes(normalizeKey(t.value))) {
        this.consume();
        left = { type: 'binary', op: 'AND', left, right: this.parseComparison() };
      } else {
        break;
      }
    }
    return left;
  }

  private parseComparison(): AstNode {
    let left = this.parseAdd();
    while (true) {
      const t = this.peek();
      if (t.type === 'op' && ['=', '!=', '<', '<=', '>', '>='].includes(t.value)) {
        this.consume();
        left = { type: 'binary', op: t.value, left, right: this.parseAdd() };
      } else {
        break;
      }
    }
    return left;
  }

  private parseAdd(): AstNode {
    let left = this.parseMul();
    while (true) {
      const t = this.peek();
      if (t.type === 'op' && (t.value === '+' || t.value === '-')) {
        this.consume();
        left = { type: 'binary', op: t.value, left, right: this.parseMul() };
      } else {
        break;
      }
    }
    return left;
  }

  private parseMul(): AstNode {
    let left = this.parsePow();
    while (true) {
      const t = this.peek();
      if (t.type === 'op' && (t.value === '*' || t.value === '/' || t.value === '%')) {
        this.consume();
        left = { type: 'binary', op: t.value, left, right: this.parsePow() };
      } else {
        break;
      }
    }
    return left;
  }

  private parsePow(): AstNode {
    const left = this.parseUnary();
    const t = this.peek();
    if (t.type === 'op' && t.value === '^') {
      this.consume();
      return { type: 'binary', op: '^', left, right: this.parsePow() };
    }
    return left;
  }

  private parseUnary(): AstNode {
    const t = this.peek();
    if (t.type === 'op' && (t.value === '-' || t.value === '+' || t.value === '!')) {
      this.consume();
      return { type: 'unary', op: t.value, arg: this.parseUnary() };
    }
    if (t.type === 'ident' && ['NAO', 'NOT'].includes(normalizeKey(t.value))) {
      this.consume();
      return { type: 'unary', op: '!', arg: this.parseUnary() };
    }
    return this.parsePrimary();
  }

  private parsePrimary(): AstNode {
    const t = this.consume();
    if (t.type === 'number') return { type: 'number', value: t.value };
    if (t.type === 'string') return { type: 'string', value: t.value };
    if (t.type === 'lparen') {
      const expr = this.parseOr();
      const close = this.consume();
      if (close.type !== 'rparen') throw new Error('#SINTAXE: Parêntese não fechado');
      return expr;
    }
    if (t.type === 'ident') {
      const norm = normalizeKey(t.value);
      if (norm === 'VERDADEIRO' || norm === 'TRUE') return { type: 'boolean', value: true };
      if (norm === 'FALSO' || norm === 'FALSE') return { type: 'boolean', value: false };

      if (this.peek().type === 'lparen') {
        this.consume(); // '('
        const args: AstNode[] = [];
        if (this.peek().type !== 'rparen') {
          while (true) {
            args.push(this.parseOr());
            if (this.peek().type === 'comma') {
              this.consume();
            } else {
              break;
            }
          }
        }
        const close = this.consume();
        if (close.type !== 'rparen') throw new Error('#SINTAXE: Parêntese de função não fechado');
        return { type: 'call', name: norm, args };
      }

      const dieMatch = DIE_RE.exec(t.value);
      if (dieMatch) {
        return { type: 'die', sides: Number(dieMatch[1]), bonus: 0 };
      }

      return { type: 'ref', name: t.value };
    }

    throw new Error('#SINTAXE: Expressão inválida');
  }
}

export function parseFormula(raw: string): AstNode {
  const expr = raw.startsWith('=') ? raw.slice(1).trim() : raw.trim();
  if (!expr) throw new Error('#SINTAXE: Fórmula vazia');
  return new Parser(tokenize(expr)).parse();
}

export function extractDependencies(ast: AstNode): string[] {
  const deps = new Set<string>();
  const walk = (node: AstNode) => {
    switch (node.type) {
      case 'ref':
        deps.add(normalizeKey(node.name));
        break;
      case 'unary':
        walk(node.arg);
        break;
      case 'binary':
        walk(node.left);
        walk(node.right);
        break;
      case 'call':
        node.args.forEach(walk);
        break;
      default:
        break;
    }
  };
  walk(ast);
  return [...deps];
}

function asNumber(v: FormulaValue): number | null {
  if (v.kind === 'number') return v.value;
  if (v.kind === 'boolean') return v.value ? 1 : 0;
  if (v.kind === 'die') return v.sides + v.bonus;
  if (v.kind === 'string') {
    const parsed = Number(v.value.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function asBool(v: FormulaValue): boolean {
  if (v.kind === 'boolean') return v.value;
  if (v.kind === 'number') return v.value !== 0;
  if (v.kind === 'string') return v.value.length > 0;
  if (v.kind === 'die') return v.sides > 0;
  return false;
}

function err(code: FormulaErrorCode, message: string): FormulaValue {
  return { kind: 'error', code, message };
}

export type FormulaResolver = (normalizedName: string) => FormulaValue | number | string | boolean | undefined;

function toFormulaValue(raw: FormulaValue | number | string | boolean | undefined, name: string): FormulaValue {
  if (raw === undefined) return err('#CAMPO_AUSENTE', `Campo '${name}' não encontrado`);
  if (typeof raw === 'number') return { kind: 'number', value: raw };
  if (typeof raw === 'boolean') return { kind: 'boolean', value: raw };
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    const die = /^d(4|6|8|10|12)(?:\s*\+\s*(\d+))?$/i.exec(trimmed);
    if (die) return { kind: 'die', sides: Number(die[1]), bonus: Number(die[2] ?? 0) };
    const n = Number(trimmed.replace(',', '.'));
    if (trimmed !== '' && Number.isFinite(n)) return { kind: 'number', value: n };
    return { kind: 'string', value: raw };
  }
  return raw;
}

function evalNode(node: AstNode, resolve: FormulaResolver): FormulaValue {
  switch (node.type) {
    case 'number':
      return { kind: 'number', value: node.value };
    case 'string':
      return { kind: 'string', value: node.value };
    case 'boolean':
      return { kind: 'boolean', value: node.value };
    case 'die':
      return { kind: 'die', sides: node.sides, bonus: node.bonus };
    case 'ref':
      return toFormulaValue(resolve(normalizeKey(node.name)), node.name);

    case 'unary': {
      const arg = evalNode(node.arg, resolve);
      if (arg.kind === 'error') return arg;
      if (node.op === '!') return { kind: 'boolean', value: !asBool(arg) };
      const n = asNumber(arg);
      if (n === null) return err('#TIPO', 'Valor não numérico');
      return { kind: 'number', value: node.op === '-' ? -n : n };
    }

    case 'binary': {
      const l = evalNode(node.left, resolve);
      if (l.kind === 'error') return l;
      const r = evalNode(node.right, resolve);
      if (r.kind === 'error') return r;

      if (node.op === 'AND') return { kind: 'boolean', value: asBool(l) && asBool(r) };
      if (node.op === 'OR') return { kind: 'boolean', value: asBool(l) || asBool(r) };

      if (['=', '!=', '<', '<=', '>', '>='].includes(node.op)) {
        const ln = asNumber(l);
        const rn = asNumber(r);
        if (ln !== null && rn !== null) {
          if (node.op === '=') return { kind: 'boolean', value: ln === rn };
          if (node.op === '!=') return { kind: 'boolean', value: ln !== rn };
          if (node.op === '<') return { kind: 'boolean', value: ln < rn };
          if (node.op === '<=') return { kind: 'boolean', value: ln <= rn };
          if (node.op === '>') return { kind: 'boolean', value: ln > rn };
          return { kind: 'boolean', value: ln >= rn };
        }
        const ls = formatFormulaValue(l);
        const rs = formatFormulaValue(r);
        if (node.op === '=') return { kind: 'boolean', value: ls === rs };
        if (node.op === '!=') return { kind: 'boolean', value: ls !== rs };
        return err('#TIPO', 'Comparação exige números');
      }

      // SWADE die + integer bonus (e.g. d12 + 2)
      if (l.kind === 'die' && (node.op === '+' || node.op === '-')) {
        const rn = asNumber(r);
        if (rn !== null) {
          return { kind: 'die', sides: l.sides, bonus: l.bonus + (node.op === '+' ? rn : -rn) };
        }
      }

      const ln = asNumber(l);
      const rn = asNumber(r);
      if (ln === null || rn === null) return err('#TIPO', 'Operação exige valores numéricos');

      switch (node.op) {
        case '+':
          return { kind: 'number', value: ln + rn };
        case '-':
          return { kind: 'number', value: ln - rn };
        case '*':
          return { kind: 'number', value: ln * rn };
        case '/':
          if (rn === 0) return err('#DIV_ZERO', 'Divisão por zero');
          return { kind: 'number', value: ln / rn };
        case '%':
          if (rn === 0) return err('#DIV_ZERO', 'Módulo por zero');
          return { kind: 'number', value: ln % rn };
        case '^':
          return { kind: 'number', value: Math.pow(ln, rn) };
        default:
          return err('#SINTAXE', `Operador inválido: ${node.op}`);
      }
    }

    case 'call': {
      const args = node.args.map((a) => evalNode(a, resolve));
      if (node.name === 'SE' || node.name === 'IF') {
        if (args.length < 2) return err('#SINTAXE', 'SE exige ao menos 2 argumentos');
        const cond = args[0];
        if (cond.kind === 'error') return cond;
        if (asBool(cond)) return args[1];
        return args[2] ?? { kind: 'string', value: '' };
      }

      const firstErr = args.find((a) => a.kind === 'error');
      if (firstErr) return firstErr;

      const nums = args.map(asNumber);
      const requireNums = () => {
        if (nums.some((n) => n === null)) return null;
        return nums as number[];
      };

      switch (node.name) {
        case 'SOMA':
        case 'SUM': {
          const ns = requireNums();
          return ns ? { kind: 'number', value: ns.reduce((a, b) => a + b, 0) } : err('#TIPO', 'SOMA exige números');
        }
        case 'MIN': {
          const ns = requireNums();
          return ns && ns.length > 0 ? { kind: 'number', value: Math.min(...ns) } : err('#TIPO', 'MIN exige números');
        }
        case 'MAX': {
          const ns = requireNums();
          return ns && ns.length > 0 ? { kind: 'number', value: Math.max(...ns) } : err('#TIPO', 'MAX exige números');
        }
        case 'MEDIA':
        case 'AVG': {
          const ns = requireNums();
          return ns && ns.length > 0
            ? { kind: 'number', value: ns.reduce((a, b) => a + b, 0) / ns.length }
            : err('#TIPO', 'MEDIA exige números');
        }
        case 'PISO':
        case 'FLOOR': {
          const ns = requireNums();
          return ns && ns.length >= 1 ? { kind: 'number', value: Math.floor(ns[0]) } : err('#TIPO', 'PISO exige número');
        }
        case 'TETO':
        case 'CEIL': {
          const ns = requireNums();
          return ns && ns.length >= 1 ? { kind: 'number', value: Math.ceil(ns[0]) } : err('#TIPO', 'TETO exige número');
        }
        case 'ARRED':
        case 'ROUND': {
          const ns = requireNums();
          if (!ns || ns.length < 1) return err('#TIPO', 'ARRED exige número');
          const factor = Math.pow(10, Math.max(0, Math.trunc(ns[1] ?? 0)));
          return { kind: 'number', value: Math.round(ns[0] * factor) / factor };
        }
        case 'ABS': {
          const ns = requireNums();
          return ns && ns.length >= 1 ? { kind: 'number', value: Math.abs(ns[0]) } : err('#TIPO', 'ABS exige número');
        }
        case 'CLAMP': {
          const ns = requireNums();
          if (!ns || ns.length < 3) return err('#SINTAXE', 'CLAMP(val, min, max)');
          return { kind: 'number', value: Math.max(ns[1], Math.min(ns[2], ns[0])) };
        }
        case 'MOD_D20':
        case 'MOD': {
          const ns = requireNums();
          return ns && ns.length >= 1
            ? { kind: 'number', value: Math.floor((ns[0] - 10) / 2) }
            : err('#TIPO', 'MOD_D20 exige número');
        }
        case 'DADO_LADO': {
          if (args.length < 1) return err('#SINTAXE', 'DADO_LADO exige um dado');
          if (args[0].kind === 'die') return { kind: 'number', value: args[0].sides };
          const n = asNumber(args[0]);
          return n !== null ? { kind: 'number', value: n } : err('#TIPO', 'DADO_LADO inválido');
        }
        case 'SINAL':
        case 'SIGN': {
          const ns = requireNums();
          if (!ns || ns.length < 1) return err('#TIPO', 'SINAL exige número');
          const val = Math.trunc(ns[0]);
          return { kind: 'string', value: val >= 0 ? `+${val}` : String(val) };
        }
        case 'CONCAT':
          return { kind: 'string', value: args.map(formatFormulaValue).join('') };
        case 'MAIUSC':
        case 'UPPER':
          return { kind: 'string', value: formatFormulaValue(args[0] ?? { kind: 'string', value: '' }).toUpperCase() };
        default:
          return err('#SINTAXE', `Função desconhecida: ${node.name}`);
      }
    }
  }
}

export function evaluateFormula(expression: string, resolve: FormulaResolver): FormulaValue {
  try {
    const ast = parseFormula(expression);
    return evalNode(ast, resolve);
  } catch (e) {
    const msg = e instanceof Error ? e.message : '#SINTAXE';
    return err('#SINTAXE', msg);
  }
}

export function formatFormulaValue(value: FormulaValue): string {
  switch (value.kind) {
    case 'number':
      return Number.isInteger(value.value) ? String(value.value) : String(Number(value.value.toFixed(2)));
    case 'string':
      return value.value;
    case 'boolean':
      return value.value ? 'VERDADEIRO' : 'FALSO';
    case 'die':
      return value.bonus === 0
        ? `d${value.sides}`
        : value.bonus > 0
          ? `d${value.sides}+${value.bonus}`
          : `d${value.sides}${value.bonus}`;
    case 'error':
      return value.code;
  }
}

/**
 * Evaluates an interconnected map of named formulas using DFS cycle detection (O(V+E)).
 * Any cycle (direct A→A or indirect A→B→C→A) yields #CICLO without crashing.
 */
export function evaluateFormulaGraph(
  formulas: Record<string, string>,
  baseValues: Record<string, number | string | boolean>
): Record<string, FormulaValue> {
  const normBase = new Map<string, number | string | boolean>();
  for (const [k, v] of Object.entries(baseValues)) normBase.set(normalizeKey(k), v);

  const normFormulas = new Map<string, string>();
  const keyMap = new Map<string, string>();
  for (const [k, expr] of Object.entries(formulas)) {
    const nk = normalizeKey(k);
    normFormulas.set(nk, expr);
    keyMap.set(nk, k);
  }

  const state = new Map<string, 'visiting' | 'done'>();
  const memo = new Map<string, FormulaValue>();

  const resolveKey = (nk: string): FormulaValue | number | string | boolean | undefined => {
    if (memo.has(nk)) return memo.get(nk);
    if (state.get(nk) === 'visiting') {
      return err('#CICLO', `Referência circular envolvendo '${nk}'`);
    }
    const expr = normFormulas.get(nk);
    if (expr !== undefined) {
      state.set(nk, 'visiting');
      const result = evaluateFormula(expr, resolveKey);
      state.set(nk, 'done');
      memo.set(nk, result);
      return result;
    }
    return normBase.get(nk);
  };

  const output: Record<string, FormulaValue> = {};
  for (const [nk, origKey] of keyMap.entries()) {
    const val = resolveKey(nk);
    output[origKey] = toFormulaValue(val, origKey);
  }
  return output;
}
