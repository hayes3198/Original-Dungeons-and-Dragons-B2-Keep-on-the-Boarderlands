import React, { useState } from 'react';
import { Dices, Trash2, X } from 'lucide-react';
import { DiceRoll } from '../types';
import { rollDiceExpression } from '../utils/dice';

interface DiceDrawerProps {
  open: boolean;
  onClose: () => void;
  history: DiceRoll[];
  onRoll: (roll: DiceRoll) => void;
  onClearHistory: () => void;
}

const STANDARD_DICE = ['1d4', '1d6', '1d8', '1d10', '1d12', '1d20', '1d100'];
const PRESETS = [
  { label: 'Morale Check', formula: '2d6' },
  { label: 'Ability Score', formula: '3d6' },
  { label: 'Tavern Patrons', formula: '4d4' },
  { label: 'Ogre Club', formula: '1d10+2' },
  { label: 'Ballista', formula: '2d6+2' },
  { label: 'Rest Healing', formula: '1d3' },
];

export const DiceDrawer: React.FC<DiceDrawerProps> = ({
  open,
  onClose,
  history,
  onRoll,
  onClearHistory,
}) => {
  const [customExpr, setCustomExpr] = useState('1d20');

  if (!open) return null;

  const triggerRoll = (formula: string, label?: string) => {
    onRoll(rollDiceExpression(formula, label));
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customExpr.trim()) return;
    triggerRoll(customExpr.trim(), 'Custom Roll');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]">
      <div
        className="w-full max-w-sm bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl"
        role="dialog"
        aria-label="Dice Roller"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dices className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">Dice Roller</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dice roller"
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 border-b border-slate-200 dark:border-slate-800">
          {/* Quick Polyhedral Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {STANDARD_DICE.map((die) => (
              <button
                key={die}
                type="button"
                onClick={() => triggerRoll(die)}
                className="py-2.5 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-blue-700 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 rounded-lg transition-colors"
              >
                {die.replace('1', '')}
              </button>
            ))}
          </div>

          {/* Custom Expression */}
          <form onSubmit={handleCustomSubmit} className="flex gap-2">
            <input
              type="text"
              value={customExpr}
              onChange={(e) => setCustomExpr(e.target.value)}
              placeholder="e.g. 2d8+1"
              className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
            >
              Roll
            </button>
          </form>

          {/* Module B2 Presets */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Module B2 Quick Rolls</p>
            <div className="grid grid-cols-2 gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => triggerRoll(p.formula, p.label)}
                  className="px-3 py-2 text-left text-xs bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors flex items-center justify-between gap-2"
                >
                  <span className="text-slate-700 dark:text-slate-200 truncate">{p.label}</span>
                  <span className="font-mono text-[11px] text-slate-500 shrink-0">{p.formula}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Roll History */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Roll History</h3>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
              Click any die above to roll. Results appear here with individual dice breakdown.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {history.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {item.label || item.formula}
                      <span className="font-mono text-slate-500 dark:text-slate-400 ml-1.5">{item.formula}</span>
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      [{item.rolls.join(', ')}]
                      {item.modifier !== 0 ? ` ${item.modifier > 0 ? '+' : ''}${item.modifier}` : ''} · {item.timestamp}
                    </p>
                  </div>
                  <span className="text-xl font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400 shrink-0">
                    {item.total}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
