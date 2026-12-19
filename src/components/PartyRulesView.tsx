import React, { useState } from 'react';
import { Award, Coins, Minus, Plus, Trash2 } from 'lucide-react';
import { PartyMember } from '../types';
import { B2_EQUIPMENT_PRICES, B2_GLOSSARY } from '../data/b2Reference';

interface PartyRulesViewProps {
  party: PartyMember[];
  onUpdateParty: (next: PartyMember[]) => void;
}

export const PartyRulesView: React.FC<PartyRulesViewProps> = ({ party, onUpdateParty }) => {
  const [subTab, setSubTab] = useState<'party' | 'xp' | 'market' | 'glossary'>('party');

  // New Party Member Form
  const [name, setName] = useState('');
  const [charClass, setCharClass] = useState('Fighter');
  const [ac, setAc] = useState('4');
  const [maxHp, setMaxHp] = useState('8');
  const [role, setRole] = useState<'PC' | 'Retainer'>('PC');
  const [rank, setRank] = useState<'Front' | 'Middle' | 'Rear'>('Front');

  // B2 Treasure & XP Calculator
  const [pp, setPp] = useState('0');
  const [gp, setGp] = useState('520');
  const [ep, setEp] = useState('0');
  const [sp, setSp] = useState('1000');
  const [cp, setCp] = useState('0');
  const [gemsGp, setGemsGp] = useState('400');
  const [monsterXp, setMonsterXp] = useState('350');
  const [xpAwardedMsg, setXpAwardedMsg] = useState<string | null>(null);

  const pcCount = party.filter((m) => m.role === 'PC').length;
  const retainerCount = party.filter((m) => m.role === 'Retainer').length;

  const totalTreasureGp =
    (parseFloat(pp) || 0) * 5 +
    (parseFloat(gp) || 0) +
    (parseFloat(ep) || 0) * 0.5 +
    (parseFloat(sp) || 0) * 0.1 +
    (parseFloat(cp) || 0) * 0.01 +
    (parseFloat(gemsGp) || 0);

  const totalMonsterXp = parseFloat(monsterXp) || 0;
  const shareDivisor = Math.max(1, pcCount + retainerCount);
  const pcTreasureXp = Math.round(totalTreasureGp / shareDivisor);
  const pcMonsterXp = Math.round(totalMonsterXp / shareDivisor);
  const pcTotalXp = pcTreasureXp + pcMonsterXp;
  const retainerTotalXp = Math.round(pcTotalXp / 2);
  const gpShareEach = +(totalTreasureGp / shareDivisor).toFixed(1);

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const hpNum = Math.max(1, parseInt(maxHp, 10) || 6);
    const member: PartyMember = {
      id: `pc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      charClass,
      level: 1,
      ac: parseInt(ac, 10) || 6,
      hp: hpNum,
      maxHp: hpNum,
      xp: 0,
      role,
      marchingRank: rank,
      notes: '',
    };
    onUpdateParty([...party, member]);
    setName('');
  };

  const handleAdjustHp = (id: string, delta: number) => {
    onUpdateParty(
      party.map((m) => (m.id === id ? { ...m, hp: Math.max(0, Math.min(m.maxHp, m.hp + delta)) } : m))
    );
  };

  const handleFullRest = () => {
    // Module B2 p.4: Characters heal 1-3 hp naturally per 24 hours of full rest
    onUpdateParty(
      party.map((m) => {
        const heal = Math.floor(Math.random() * 3) + 1;
        return { ...m, hp: Math.min(m.maxHp, m.hp + heal) };
      })
    );
  };

  const handleAwardXpToParty = () => {
    if (party.length === 0) return;
    onUpdateParty(
      party.map((m) => ({
        ...m,
        xp: m.xp + (m.role === 'PC' ? pcTotalXp : retainerTotalXp),
      }))
    );
    setXpAwardedMsg(
      `Awarded +${pcTotalXp} XP to ${pcCount} PC(s)${retainerCount > 0 ? ` and +${retainerTotalXp} XP to ${retainerCount} retainer(s)` : ''}.`
    );
    setTimeout(() => setXpAwardedMsg(null), 3500);
  };

  return (
    <div className="space-y-5">
      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(
            [
              { id: 'party', label: `Party Roster (${party.length})` },
              { id: 'xp', label: 'Treasure & XP Split' },
              { id: 'market', label: 'Keep Market & Tavern' },
              { id: 'glossary', label: 'Module Glossary' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subTab === t.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === 'party' && party.length > 0 && (
          <button
            type="button"
            onClick={handleFullRest}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
          >
            Rest 24 Hours (+1d3 HP)
          </button>
        )}
      </div>

      {/* TAB 1: PARTY ROSTER & MARCHING ORDER */}
      {subTab === 'party' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddMember}
            className="grid grid-cols-2 sm:grid-cols-7 gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Character name"
              className="col-span-2 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            />
            <select
              value={charClass}
              onChange={(e) => setCharClass(e.target.value)}
              className="px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
            >
              <option>Fighter</option>
              <option>Cleric</option>
              <option>Magic-User</option>
              <option>Thief</option>
              <option>Dwarf</option>
              <option>Elf</option>
              <option>Halfling</option>
              <option>Man-at-Arms</option>
            </select>
            <input
              type="number"
              value={ac}
              onChange={(e) => setAc(e.target.value)}
              placeholder="AC"
              title="Armor Class"
              className="px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <input
              type="number"
              value={maxHp}
              onChange={(e) => setMaxHp(e.target.value)}
              placeholder="Max HP"
              title="Max Hit Points"
              className="px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'PC' | 'Retainer')}
              className="px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
            >
              <option value="PC">PC</option>
              <option value="Retainer">Retainer</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Member
            </button>
          </form>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {party.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">No adventurers in the party yet</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add characters above or recruit from the 20 pre-generated NPCs in the Rumors & NPCs tab.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-3 px-4 font-medium">Adventurer</th>
                      <th className="py-3 px-3 font-medium">Marching Order</th>
                      <th className="py-3 px-3 font-medium text-right">AC</th>
                      <th className="py-3 px-3 font-medium">Hit Points</th>
                      <th className="py-3 px-3 font-medium text-right">XP</th>
                      <th className="py-3 px-3 font-medium">Gear / Notes</th>
                      <th className="py-3 px-4 font-medium text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {party.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">{m.name}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {m.charClass} · Lvl {m.level} · {m.role}
                          </p>
                        </td>
                        <td className="py-3 px-3">
                          <select
                            aria-label={`Marching rank for ${m.name}`}
                            value={m.marchingRank}
                            onChange={(e) =>
                              onUpdateParty(
                                party.map((p) =>
                                  p.id === m.id
                                    ? { ...p, marchingRank: e.target.value as 'Front' | 'Middle' | 'Rear' }
                                    : p
                                )
                              )
                            }
                            className="px-2 py-1 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded text-slate-900 dark:text-slate-100"
                          >
                            <option value="Front">Front Rank</option>
                            <option value="Middle">Middle Rank</option>
                            <option value="Rear">Rear Guard</option>
                          </select>
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100">
                          {m.ac}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAdjustHp(m.id, -1)}
                              className="p-1 bg-slate-100 hover:bg-red-100 dark:bg-slate-800 dark:hover:bg-red-950/60 rounded"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono tabular-nums font-semibold min-w-[44px] text-center">
                              {m.hp}/{m.maxHp}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustHp(m.id, 1)}
                              className="p-1 bg-slate-100 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-emerald-950/60 rounded"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100">
                          {m.xp.toLocaleString()}
                        </td>
                        <td className="py-3 px-3">
                          <input
                            type="text"
                            value={m.notes}
                            onChange={(e) =>
                              onUpdateParty(party.map((p) => (p.id === m.id ? { ...p, notes: e.target.value } : p)))
                            }
                            placeholder="Spells, torches, caller, mapper..."
                            className="w-48 px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                          />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onUpdateParty(party.filter((p) => p.id !== m.id))}
                            aria-label={`Remove ${m.name}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TREASURE & XP DIVISION CALCULATOR */}
      {subTab === 'xp' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <Coins className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                Dividing Treasure & Computing Experience
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Follows B2 rules (p. 4–5): 1 gp non-magical treasure = 1 XP. Retainers receive an equal gold share and 1/2 normal XP.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Platinum (5 gp ea)', val: pp, set: setPp },
                { label: 'Gold (1 gp ea)', val: gp, set: setGp },
                { label: 'Electrum (0.5 gp ea)', val: ep, set: setEp },
                { label: 'Silver (0.1 gp ea)', val: sp, set: setSp },
                { label: 'Copper (0.01 gp ea)', val: cp, set: setCp },
                { label: 'Gems & Jewelry (gp)', val: gemsGp, set: setGemsGp },
              ].map((field) => (
                <label key={field.label} className="block space-y-1">
                  <span className="text-xs text-slate-600 dark:text-slate-400">{field.label}</span>
                  <input
                    type="number"
                    min="0"
                    value={field.val}
                    onChange={(e) => field.set(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </label>
              ))}
            </div>

            <label className="block space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Total Monster XP Defeated (e.g. 19 orcs = 190, 7 skeletons = 35, 1 ogre = 125)
              </span>
              <input
                type="number"
                min="0"
                value={monsterXp}
                onChange={(e) => setMonsterXp(e.target.value)}
                className="w-full sm:w-64 px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">Expedition Summary</h3>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                <div className="py-2.5 flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-400">Active Party</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {pcCount} PCs · {retainerCount} Retainers
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-400">Total Non-Magical Value</dt>
                  <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {totalTreasureGp.toLocaleString(undefined, { maximumFractionDigits: 2 })} gp
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-400">Gold Share per Member</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{gpShareEach} gp</dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-400">XP per Player Character</dt>
                  <dd className="font-mono font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                    {pcTotalXp.toLocaleString()} XP ({pcTreasureXp} + {pcMonsterXp})
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-400">XP per Retainer (Half)</dt>
                  <dd className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {retainerTotalXp.toLocaleString()} XP
                  </dd>
                </div>
              </dl>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              {xpAwardedMsg && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">{xpAwardedMsg}</p>
              )}
              <button
                type="button"
                disabled={party.length === 0}
                onClick={handleAwardXpToParty}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors"
              >
                <Award className="w-4 h-4" />
                Award XP to Party Roster
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KEEP MARKET & TAVERN PRICES */}
      {subTab === 'market' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Weapons & Armor (Trader Area 10 / Smithy Area 8)
              </h3>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 px-4 font-medium">Weapon</th>
                  <th className="py-2.5 px-3 font-medium">Damage</th>
                  <th className="py-2.5 px-4 font-medium text-right">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {B2_EQUIPMENT_PRICES.weapons.map((w) => (
                  <tr key={w.item}>
                    <td className="py-2 px-4 text-slate-900 dark:text-slate-100">{w.item}</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-400">{w.damage}</td>
                    <td className="py-2 px-4 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100">
                      {w.cost}
                    </td>
                  </tr>
                ))}
                {B2_EQUIPMENT_PRICES.armor.map((a) => (
                  <tr key={a.item} className="bg-slate-50/50 dark:bg-slate-950/40">
                    <td className="py-2 px-4 font-medium text-slate-900 dark:text-slate-100">{a.item}</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-400">AC {a.ac}</td>
                    <td className="py-2 px-4 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100">
                      {a.cost}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Dungeon Equipment (Provisioner Area 9)
                </h3>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {B2_EQUIPMENT_PRICES.gear.map((g) => (
                    <tr key={g.item}>
                      <td className="py-2 px-4 text-slate-900 dark:text-slate-100">{g.item}</td>
                      <td className="py-2 px-4 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100">
                        {g.cost}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Tavern Bill of Fare & Inn Lodging (Areas 14 & 15)
                </h3>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {B2_EQUIPMENT_PRICES.tavern.map((t) => (
                    <tr key={t.item}>
                      <td className="py-2 px-4 text-slate-900 dark:text-slate-100">{t.item}</td>
                      <td className="py-2 px-4 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100">
                        {t.cost}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: GLOSSARY */}
      {subTab === 'glossary' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">
            Module B2 Glossary of Terms
          </h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            {B2_GLOSSARY.map((item) => (
              <div key={item.term} className="py-2 border-b border-slate-100 dark:border-slate-800">
                <dt className="font-semibold text-slate-900 dark:text-slate-100">{item.term}</dt>
                <dd className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  {item.definition}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
};
