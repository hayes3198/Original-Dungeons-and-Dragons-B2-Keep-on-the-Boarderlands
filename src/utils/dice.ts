import { DiceRoll } from '../types';

export function rollDiceExpression(formula: string, label?: string): DiceRoll {
  const cleaned = formula.trim().toLowerCase().replace(/\s+/g, '');
  const match = cleaned.match(/^(\d*)d(\d+)([+-]\d+)?$/);

  if (!match) {
    const fallback = Math.floor(Math.random() * 20) + 1;
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      formula: '1d20',
      rolls: [fallback],
      modifier: 0,
      total: fallback,
      label,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
  }

  const count = Math.min(Math.max(parseInt(match[1] || '1', 10), 1), 50);
  const sides = Math.min(Math.max(parseInt(match[2], 10), 2), 1000);
  const modifier = match[3] ? parseInt(match[3], 10) : 0;

  const rolls: number[] = [];
  for (let i = 0; i < count; i++) {
    rolls.push(Math.floor(Math.random() * sides) + 1);
  }
  const sum = rolls.reduce((acc, n) => acc + n, 0);

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    formula: `${count}d${sides}${modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : ''}`,
    rolls,
    modifier,
    total: sum + modifier,
    label,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}

export function rollRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
