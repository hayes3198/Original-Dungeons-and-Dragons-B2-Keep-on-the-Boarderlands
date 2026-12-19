import React, { useState } from 'react';
import { Dices, Minus, Plus, RotateCcw, Shield, Swords, Trash2, Users } from 'lucide-react';
import { Combatant, CreatureStatBlock, PartyMember } from '../types';
import {
  B2_CHARACTER_ATTACK_TABLE,
  B2_MONSTER_ATTACK_TABLE,
  B2_SAVING_THROWS,
  B2_TURN_UNDEAD,
  B2_WANDERING_MONSTERS,
} from '../data/b2Reference';
import { rollRange } from '../utils/dice';

interface CombatTablesViewProps {
  combatants: Combatant[];
  party: PartyMember[];
  onUpdateCombatants: (next: Combatant[]) => void;
  onAddCreaturesToCombat: (creatures: CreatureStatBlock[], sourceLabel: string) => void;
}

export const CombatTablesView: React.FC<CombatTablesViewProps> = ({
  combatants,
  party,
  onUpdateCombatants,
  onAddCreaturesToCombat,
}) => {
  const [subTab, setSubTab] = useState<'tracker' | 'wandering' | 'matrices'>('tracker');
  const [round, setRound] = useState<number>(1);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [moraleFeedback, setMoraleFeedback] = useState<string | null>(null);

  // Quick Add Combatant Form
  const [newName, setNewName] = useState('');
  const [newAc, setNewAc] = useState('7');
  const [newHp, setNewHp] = useState('5');
  const [newDmg, setNewDmg] = useState('1-6');
  const [newMorale, setNewMorale] = useState('8');

  // Wandering Monster Roller
  const [dungeonLevel, setDungeonLevel] = useState<1 | 2 | 3>(1);
  const [rolledWandering, setRolledWandering] = useState<{
    roll: number;
    name: string;
    alignment: string;
    qty: number;
    countSpec: string;
  } | null>(null);

  const sortedCombatants = [...combatants].sort((a, b) => b.initiative - a.initiative);

  const handleLoadParty = () => {
    const existingNames = new Set(combatants.map((c) => c.name));
    const toAdd: Combatant[] = party
      .filter((p) => !existingNames.has(p.name))
      .map((p) => ({
        id: `party-${p.id}-${Date.now()}`,
        name: p.name,
        type: 'party',
        initiative: rollRange(1, 6),
        ac: p.ac,
        hp: p.hp,
        maxHp: p.maxHp,
        damage: '1-6',
        condition: '',
        sourceLocation: `${p.charClass} Lvl ${p.level}`,
      }));
    if (toAdd.length > 0) {
      onUpdateCombatants([...combatants, ...toAdd]);
    }
  };

  const handleRollInitiative = () => {
    const partyInit = rollRange(1, 6);
    const monsterInit = rollRange(1, 6);
    const updated = combatants.map((c) => ({
      ...c,
      initiative: c.type === 'party' ? partyInit : monsterInit,
    }));
    onUpdateCombatants(updated);
    setActiveIndex(0);
    setMoraleFeedback(`Group Initiative rolled — Party: ${partyInit}, Monsters: ${monsterInit}`);
  };

  const handleAdjustHp = (id: string, delta: number) => {
    onUpdateCombatants(
      combatants.map((c) => (c.id === id ? { ...c, hp: Math.max(0, Math.min(c.maxHp + 20, c.hp + delta)) } : c))
    );
  };

  const handleUpdateCondition = (id: string, condition: string) => {
    onUpdateCombatants(combatants.map((c) => (c.id === id ? { ...c, condition } : c)));
  };

  const handleRemoveCombatant = (id: string) => {
    onUpdateCombatants(combatants.filter((c) => c.id !== id));
  };

  const handleMoraleCheck = (combatant: Combatant) => {
    const roll = rollRange(1, 6) + rollRange(1, 6);
    const ml = combatant.morale ?? 8;
    const passed = roll <= ml;
    setMoraleFeedback(
      `Morale check for ${combatant.name}: rolled ${roll} vs ML ${ml} — ${
        passed ? 'Stands firm!' : 'Flees or surrenders!'
      }`
    );
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const hpNum = Math.max(1, parseInt(newHp, 10) || 5);
    const entry: Combatant = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: newName.trim(),
      type: 'monster',
      initiative: rollRange(1, 6),
      ac: parseInt(newAc, 10) || 7,
      hp: hpNum,
      maxHp: hpNum,
      damage: newDmg.trim() || '1-6',
      morale: parseInt(newMorale, 10) || 8,
      condition: '',
      sourceLocation: 'Custom',
    };
    onUpdateCombatants([...combatants, entry]);
    setNewName('');
  };

  const handleNextTurn = () => {
    if (sortedCombatants.length === 0) return;
    if (activeIndex + 1 >= sortedCombatants.length) {
      setActiveIndex(0);
      setRound((r) => r + 1);
    } else {
      setActiveIndex((i) => i + 1);
    }
  };

  const handleRollWandering = () => {
    const table = B2_WANDERING_MONSTERS[dungeonLevel];
    const roll = rollRange(1, 20);
    const entry = table.find((e) => e.roll === roll) || table[0];
    const [minStr, maxStr] = entry.count.split('-');
    const min = parseInt(minStr, 10) || 1;
    const max = parseInt(maxStr || minStr, 10) || min;
    const qty = rollRange(min, max);
    setRolledWandering({
      roll,
      name: entry.name,
      alignment: entry.alignment,
      qty,
      countSpec: entry.count,
    });
  };

  const handleSpawnWandering = () => {
    if (!rolledWandering) return;
    const hd = dungeonLevel === 1 ? 'HD 1' : dungeonLevel === 2 ? 'HD 2' : 'HD 3';
    const hp = dungeonLevel === 1 ? 4 : dungeonLevel === 2 ? 9 : 14;
    onAddCreaturesToCombat(
      [
        {
          name: rolledWandering.name.replace('*', ''),
          count: rolledWandering.qty,
          ac: 6,
          hdOrLevel: hd,
          hp,
          attacks: '1',
          damage: '1-6',
          morale: 8,
        },
      ],
      `Wandering (Level ${dungeonLevel})`
    );
    setSubTab('tracker');
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('tracker')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'tracker'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Combat Tracker ({combatants.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('wandering')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'wandering'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Wandering Monsters
          </button>
          <button
            type="button"
            onClick={() => setSubTab('matrices')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'matrices'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Attack & Save Tables
          </button>
        </div>

        {subTab === 'tracker' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mr-1">
              Round {round}
            </span>
            <button
              type="button"
              onClick={handleLoadParty}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Users className="w-3.5 h-3.5" />
              Add Party
            </button>
            <button
              type="button"
              onClick={handleRollInitiative}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Dices className="w-3.5 h-3.5" />
              Roll Initiative (d6)
            </button>
            <button
              type="button"
              onClick={handleNextTurn}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Next Turn
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: COMBAT TRACKER */}
      {subTab === 'tracker' && (
        <div className="space-y-4">
          {moraleFeedback && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl text-xs text-blue-950 dark:text-blue-100">
              <span>{moraleFeedback}</span>
              <button
                type="button"
                onClick={() => setMoraleFeedback(null)}
                className="text-blue-700 dark:text-blue-300 hover:underline whitespace-nowrap"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Quick Add Combatant Bar */}
          <form
            onSubmit={handleAddCustom}
            className="grid grid-cols-2 sm:grid-cols-6 gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Combatant name (e.g. Orc #1)"
              className="col-span-2 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            />
            <input
              type="number"
              value={newAc}
              onChange={(e) => setNewAc(e.target.value)}
              placeholder="AC"
              title="Armor Class"
              className="px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            />
            <input
              type="number"
              value={newHp}
              onChange={(e) => setNewHp(e.target.value)}
              placeholder="HP"
              title="Hit Points"
              className="px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            />
            <input
              type="text"
              value={newDmg}
              onChange={(e) => setNewDmg(e.target.value)}
              placeholder="Dmg (1-6)"
              title="Damage"
              className="px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Combatant
            </button>
          </form>

          {/* Combatants Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {sortedCombatants.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <Swords className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">No active encounter</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Click &ldquo;Send to Combat&rdquo; from any room in the Atlas or Locations view, spawn a Wandering Monster, or click &ldquo;Add Party&rdquo; above.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4 font-medium w-16">Init</th>
                        <th className="py-3 px-4 font-medium">Combatant</th>
                        <th className="py-3 px-3 font-medium text-right">AC</th>
                        <th className="py-3 px-3 font-medium">Hit Points</th>
                        <th className="py-3 px-3 font-medium">Damage</th>
                        <th className="py-3 px-3 font-medium">Condition / Notes</th>
                        <th className="py-3 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {sortedCombatants.map((c, idx) => {
                        const isTurn = idx === activeIndex;
                        const isDown = c.hp <= 0;
                        return (
                          <tr
                            key={c.id}
                            className={`transition-colors ${
                              isTurn
                                ? 'bg-blue-50/70 dark:bg-blue-950/40'
                                : isDown
                                ? 'opacity-55 bg-slate-50/60 dark:bg-slate-950/40'
                                : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="py-3 px-4 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                              {c.initiative}
                            </td>
                            <td className="py-3 px-4">
                              <p
                                className={`font-semibold ${
                                  isDown
                                    ? 'line-through text-slate-500'
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {c.name}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {c.type === 'party' ? 'Party' : 'Enemy'}
                                {c.sourceLocation ? ` · ${c.sourceLocation}` : ''}
                                {isDown ? ' · Defeated' : ''}
                              </p>
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100">
                              {c.ac}
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleAdjustHp(c.id, -1)}
                                  aria-label="Subtract 1 HP"
                                  className="p-1 bg-slate-100 hover:bg-red-100 dark:bg-slate-800 dark:hover:bg-red-950/60 text-slate-700 dark:text-slate-200 rounded transition-colors"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="font-mono tabular-nums font-semibold min-w-[46px] text-center text-slate-900 dark:text-slate-100">
                                  {c.hp}/{c.maxHp}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustHp(c.id, 1)}
                                  aria-label="Add 1 HP"
                                  className="p-1 bg-slate-100 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 rounded transition-colors"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustHp(c.id, -5)}
                                  className="px-1.5 py-0.5 text-[11px] font-mono text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded transition-colors"
                                >
                                  -5
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                              {c.damage}
                            </td>
                            <td className="py-3 px-3">
                              <input
                                type="text"
                                value={c.condition}
                                onChange={(e) => handleUpdateCondition(c.id, e.target.value)}
                                placeholder="e.g. Asleep, Held, Poisoned"
                                className="w-40 px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
                              />
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              {c.type !== 'party' && (
                                <button
                                  type="button"
                                  onClick={() => handleMoraleCheck(c)}
                                  className="mr-2 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded transition-colors"
                                >
                                  ML {c.morale ?? 8}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveCombatant(c.id)}
                                aria-label="Remove combatant"
                                className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors align-middle"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Remember: 1 entire melee counts as 1 normal turn (10 min) for recovery and bandaging.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateCombatants(combatants.filter((c) => c.hp > 0))}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Clear Defeated
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateCombatants([]);
                        setRound(1);
                        setActiveIndex(0);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Encounter
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: WANDERING MONSTERS */}
      {subTab === 'wandering' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                Wandering Monster Generator (Module B2)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select dungeon depth (Levels 1–3) and roll d20 for random encounters from the B2 reference insert.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {([1, 2, 3] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setDungeonLevel(lvl);
                      setRolledWandering(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      dungeonLevel === lvl
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    Level {lvl}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleRollWandering}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
              >
                <Dices className="w-3.5 h-3.5" />
                Roll Encounter
              </button>
            </div>
          </div>

          {rolledWandering && (
            <div className="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-blue-700 dark:text-blue-400 tabular-nums">
                  Rolled {rolledWandering.roll} on Level {dungeonLevel} Table
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-50 mt-0.5">
                  {rolledWandering.qty}× {rolledWandering.name}{' '}
                  <span className="text-xs font-normal text-slate-600 dark:text-slate-400">
                    (Alignment: {rolledWandering.alignment} · Range: {rolledWandering.countSpec})
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleSpawnWandering}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
              >
                <Swords className="w-3.5 h-3.5" />
                Add {rolledWandering.qty} to Combat Tracker
              </button>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
              {[0, 10].map((offset) => (
                <table key={offset} className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-4 font-medium w-12">d20</th>
                      <th className="py-2.5 px-3 font-medium">Monster</th>
                      <th className="py-2.5 px-3 font-medium">Align</th>
                      <th className="py-2.5 px-4 font-medium text-right">No.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {B2_WANDERING_MONSTERS[dungeonLevel].slice(offset, offset + 10).map((row) => {
                      const active = rolledWandering?.roll === row.roll;
                      return (
                        <tr
                          key={row.roll}
                          className={active ? 'bg-blue-50 dark:bg-blue-950/50 font-medium' : ''}
                        >
                          <td className="py-2 px-4 font-mono tabular-nums text-slate-500">{row.roll}</td>
                          <td className="py-2 px-3 text-slate-900 dark:text-slate-100">{row.name}</td>
                          <td className="py-2 px-3 text-slate-500 dark:text-slate-400">{row.alignment}</td>
                          <td className="py-2 px-4 font-mono tabular-nums text-right text-slate-700 dark:text-slate-300">
                            {row.count}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ATTACK & SAVING THROW MATRICES */}
      {subTab === 'matrices' && (
        <div className="space-y-6">
          {/* Character & Monster Attack Tables */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <Swords className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                Basic D&D Character & Monster Attack Matrices (Roll Needed to Hit AC)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 font-medium">Attacker Level / HD</th>
                    {B2_CHARACTER_ATTACK_TABLE.acs.map((ac) => (
                      <th key={ac} className="py-2.5 px-2 font-mono tabular-nums text-center">
                        AC {ac}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {B2_CHARACTER_ATTACK_TABLE.rows.map((row) => (
                    <tr key={row.label} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">{row.label}</td>
                      {row.rolls.map((val, i) => (
                        <td key={i} className="py-2.5 px-2 font-mono tabular-nums text-center text-slate-700 dark:text-slate-300">
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {B2_MONSTER_ATTACK_TABLE.rows.map((row) => (
                    <tr key={row.hd} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-medium text-slate-700 dark:text-slate-300">Monster HD {row.hd}</td>
                      {row.rolls.map((val, i) => (
                        <td key={i} className="py-2.5 px-2 font-mono tabular-nums text-center text-slate-600 dark:text-slate-400">
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Saving Throws */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Saving Throws (Levels 1–3)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-4 font-medium">Class</th>
                      <th className="py-2.5 px-2 font-medium text-center">Death/Poison</th>
                      <th className="py-2.5 px-2 font-medium text-center">Wands</th>
                      <th className="py-2.5 px-2 font-medium text-center">Stone</th>
                      <th className="py-2.5 px-2 font-medium text-center">Breath</th>
                      <th className="py-2.5 px-2 font-medium text-center">Spells</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {B2_SAVING_THROWS.map((row) => (
                      <tr key={row.charClass}>
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">{row.charClass}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.deathPoison}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.magicWands}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.paralysisStone}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.dragonBreath}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.spells}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Clerics vs Undead */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Clerics vs. Undead (2d6 Roll Needed)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-4 font-medium">Cleric Level</th>
                      <th className="py-2.5 px-2 font-medium text-center">Skeleton</th>
                      <th className="py-2.5 px-2 font-medium text-center">Zombie</th>
                      <th className="py-2.5 px-2 font-medium text-center">Ghoul</th>
                      <th className="py-2.5 px-2 font-medium text-center">Wight</th>
                      <th className="py-2.5 px-2 font-medium text-center">Wraith</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {B2_TURN_UNDEAD.map((row) => (
                      <tr key={row.level}>
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">{row.level}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.skeletons}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.zombies}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.ghouls}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.wights}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-center">{row.wraiths}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                T = Automatic Turn. Note: Shrine of Evil Chaos undead wear amulets and are turned one tier higher (skeletons as zombies; zombies as ghouls).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
