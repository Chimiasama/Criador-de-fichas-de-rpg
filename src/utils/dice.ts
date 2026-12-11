export interface DiceRollResult {
  id: string;
  label: string;
  notation: string;
  dieString?: string;
  rolls: number[];
  wildRolls?: number[];
  modifier: number;
  penalty?: number;
  total: number;
  wildTotal?: number;
  isSwade?: boolean;
  isSuccess?: boolean;
  isRaise?: boolean;
  isCriticalFail?: boolean;
  timestamp: number;
}

const SWADE_DIE_FACES: Record<string, { sides: number; mod: number }> = {
  'd4-2': { sides: 4, mod: -2 },
  d4: { sides: 4, mod: 0 },
  d6: { sides: 6, mod: 0 },
  d8: { sides: 8, mod: 0 },
  d10: { sides: 10, mod: 0 },
  d12: { sides: 12, mod: 0 },
  'd12+1': { sides: 12, mod: 1 },
  'd12+2': { sides: 12, mod: 2 },
  'd12+3': { sides: 12, mod: 3 },
  'd12+4': { sides: 12, mod: 4 },
};

/**
 * Calculates SWADE derived base value: 2 + (die sides / 2)
 * Used for Aparar (2 + Lutar/2) and Resistência base (2 + Vigor/2)
 */
export function calcSwadeHalfDiePlusTwo(dieString?: string): number {
  const clean = (dieString || 'd4-2').trim().toLowerCase();
  if (clean === 'd4-2') return 2;
  const parsed = SWADE_DIE_FACES[clean];
  if (!parsed) return 4;
  return 2 + Math.floor(parsed.sides / 2) + Math.floor(parsed.mod / 2);
}

function rollExplodingDie(sides: number): number[] {
  const results: number[] = [];
  let roll = Math.floor(Math.random() * sides) + 1;
  results.push(roll);
  let safety = 0;
  while (roll === sides && safety < 15) {
    roll = Math.floor(Math.random() * sides) + 1;
    results.push(roll);
    safety++;
  }
  return results;
}

export function rollSwadeTrait(
  label: string,
  dieString: string,
  includeWildDie = true,
  penalty = 0
): DiceRollResult {
  const clean = dieString.trim().toLowerCase();
  const parsed = SWADE_DIE_FACES[clean] || { sides: 4, mod: -2 };
  const rolls = rollExplodingDie(parsed.sides);
  const netMod = parsed.mod - Math.abs(penalty);
  const traitSum = rolls.reduce((a, b) => a + b, 0) + netMod;

  let wildRolls: number[] | undefined;
  let wildTotal: number | undefined;
  if (includeWildDie) {
    wildRolls = rollExplodingDie(6);
    wildTotal = wildRolls.reduce((a, b) => a + b, 0) + netMod;
  }

  const bestTotal = wildTotal !== undefined ? Math.max(traitSum, wildTotal) : traitSum;
  const isCriticalFail =
    rolls[0] === 1 && (wildRolls === undefined || wildRolls[0] === 1);

  const penText = penalty > 0 ? ` - ${penalty} (Pen.)` : '';

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label,
    notation: `${dieString}${includeWildDie ? ' + Selvagem d6' : ''}${penText}`,
    dieString,
    rolls,
    wildRolls,
    modifier: netMod,
    penalty,
    total: traitSum,
    wildTotal,
    isSwade: true,
    isSuccess: !isCriticalFail && bestTotal >= 4,
    isRaise: !isCriticalFail && bestTotal >= 8,
    isCriticalFail,
    timestamp: Date.now(),
  };
}

export function rollD20(label: string, modifier: number): DiceRollResult {
  const die = Math.floor(Math.random() * 20) + 1;
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label,
    notation: `1d20 ${modifier >= 0 ? `+ ${modifier}` : `- ${Math.abs(modifier)}`}`,
    rolls: [die],
    modifier,
    total: die + modifier,
    isSwade: false,
    timestamp: Date.now(),
  };
}

export function rollPercentile(label: string, target: number): DiceRollResult {
  const roll = Math.floor(Math.random() * 100) + 1;
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label,
    notation: `1d100 (Alvo ${target}%)`,
    rolls: [roll],
    modifier: 0,
    total: roll,
    isSuccess: roll <= target,
    isRaise: roll <= Math.floor(target / 5),
    isCriticalFail: roll >= 96,
    timestamp: Date.now(),
  };
}

export function rollPoolD6(label: string, diceCount: number): DiceRollResult {
  const count = Math.max(1, diceCount);
  const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
  const highest = Math.max(...rolls);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label,
    notation: `${count}d6`,
    rolls,
    modifier: 0,
    total: highest,
    isSuccess: highest >= 4,
    isRaise: highest === 6,
    timestamp: Date.now(),
  };
}
