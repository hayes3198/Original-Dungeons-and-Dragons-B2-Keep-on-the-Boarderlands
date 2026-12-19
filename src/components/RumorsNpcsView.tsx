import React, { useState } from 'react';
import { Check, Dices, Eye, EyeOff, UserPlus } from 'lucide-react';
import { Campaign, PreGenNpc } from '../types';
import { B2_PERSONALITIES, B2_PREGEN_NPCS } from '../data/b2Reference';

interface RumorsNpcsViewProps {
  campaign: Campaign;
  revealedRumors: number[];
  npcAssignments: Record<number, string>;
  onToggleRumor: (id: number) => void;
  onAssignNpc: (npcId: number, role: string) => void;
  onRecruitNpc: (npc: PreGenNpc) => void;
}

export const RumorsNpcsView: React.FC<RumorsNpcsViewProps> = ({
  campaign,
  revealedRumors,
  npcAssignments,
  onToggleRumor,
  onAssignNpc,
  onRecruitNpc,
}) => {
  const [subTab, setSubTab] = useState<'rumors' | 'npcs'>('rumors');
  const [showTruth, setShowTruth] = useState<boolean>(true);
  const [lastRolledRumor, setLastRolledRumor] = useState<number | null>(null);
  const [rolledPersonality, setRolledPersonality] = useState<string | null>(null);
  const [recruitedId, setRecruitedId] = useState<number | null>(null);

  const handleRollRumor = () => {
    const unrevealed = campaign.rumors.filter((r) => !revealedRumors.includes(r.id));
    const pool = unrevealed.length > 0 ? unrevealed : campaign.rumors;
    if (pool.length === 0) return;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setLastRolledRumor(picked.id);
    if (!revealedRumors.includes(picked.id)) {
      onToggleRumor(picked.id);
    }
  };

  const handleRollPersonality = () => {
    const p1 = B2_PERSONALITIES[Math.floor(Math.random() * B2_PERSONALITIES.length)];
    let p2 = B2_PERSONALITIES[Math.floor(Math.random() * B2_PERSONALITIES.length)];
    if (p2 === p1) {
      p2 = B2_PERSONALITIES[(B2_PERSONALITIES.indexOf(p1) + 3) % B2_PERSONALITIES.length];
    }
    setRolledPersonality(`${p1}, ${p2.toLowerCase()}`);
  };

  const handleRecruit = (npc: PreGenNpc) => {
    onRecruitNpc(npc);
    setRecruitedId(npc.id);
    setTimeout(() => setRecruitedId(null), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Sub-Navigation Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('rumors')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'rumors'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Rumor Table ({campaign.rumors.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('npcs')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'npcs'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Pre-Generated NPCs ({B2_PREGEN_NPCS.length})
          </button>
        </div>

        {subTab === 'rumors' ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTruth((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {showTruth ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showTruth ? 'Hide DM Truth' : 'Show DM Truth'}
            </button>
            <button
              type="button"
              onClick={handleRollRumor}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Dices className="w-3.5 h-3.5" />
              Roll Random Rumor
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            {rolledPersonality && (
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Rolled trait: <strong className="text-slate-900 dark:text-slate-50">{rolledPersonality}</strong>
              </span>
            )}
            <button
              type="button"
              onClick={handleRollPersonality}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Dices className="w-3.5 h-3.5" />
              Roll Personality (2d20)
            </button>
          </div>
        )}
      </div>

      {subTab === 'rumors' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                Keep & Tavern Rumor Table (d20)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Give one starting rumor privately to each player; additional stories cost a drink at the Tavern (Area 15).
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {revealedRumors.length} / {campaign.rumors.length} shared
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 font-medium w-12">d20</th>
                  <th className="py-3 px-4 font-medium">Rumor Text</th>
                  {showTruth && <th className="py-3 px-4 font-medium w-24">Veracity</th>}
                  {showTruth && <th className="py-3 px-4 font-medium">DM Reference</th>}
                  <th className="py-3 px-4 font-medium text-right w-28">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {campaign.rumors.map((rumor) => {
                  const isShared = revealedRumors.includes(rumor.id);
                  const isHighlighted = lastRolledRumor === rumor.id;
                  return (
                    <tr
                      key={rumor.id}
                      className={`transition-colors ${
                        isHighlighted
                          ? 'bg-blue-50/70 dark:bg-blue-950/40'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                        {String(rumor.id).padStart(2, '0')}
                      </td>
                      <td className="py-3 px-4 text-slate-900 dark:text-slate-100 leading-snug">{rumor.text}</td>
                      {showTruth && (
                        <td className="py-3 px-4 text-xs font-medium">
                          <span
                            className={
                              rumor.isTrue
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-red-700 dark:text-red-400'
                            }
                          >
                            {rumor.isTrue ? 'True' : 'False (F)'}
                          </span>
                        </td>
                      )}
                      {showTruth && (
                        <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 leading-snug">
                          {rumor.dmNote}
                        </td>
                      )}
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onToggleRumor(rumor.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                            isShared
                              ? 'bg-slate-900 text-white dark:bg-blue-600'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                          }`}
                        >
                          {isShared && <Check className="w-3 h-3" />}
                          {isShared ? 'Shared' : 'Share'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Module B2 Pre-Generated Character & NPC Roster
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Key any character below to a Keep inhabitant (e.g., &ldquo;Taverner&rdquo;) or recruit them directly into the party as a PC or retainer.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-3 font-medium">#</th>
                  <th className="py-3 px-3 font-medium">Class / Ancestry</th>
                  <th className="py-3 px-2 font-medium text-right">STR</th>
                  <th className="py-3 px-2 font-medium text-right">INT</th>
                  <th className="py-3 px-2 font-medium text-right">WIS</th>
                  <th className="py-3 px-2 font-medium text-right">DEX</th>
                  <th className="py-3 px-2 font-medium text-right">CON</th>
                  <th className="py-3 px-2 font-medium text-right">CHA</th>
                  <th className="py-3 px-3 font-medium">Personality (DM Only)</th>
                  <th className="py-3 px-3 font-medium">Keyed Role in Keep</th>
                  <th className="py-3 px-3 font-medium text-right">Party</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {B2_PREGEN_NPCS.map((npc) => (
                  <tr key={npc.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">c#{npc.id}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">
                      {npc.charClass}{' '}
                      <span className="font-normal text-slate-500 dark:text-slate-400">· {npc.category}</span>
                    </td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right">{npc.str}</td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right">{npc.int}</td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right">{npc.wis}</td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right">{npc.dex}</td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right">{npc.con}</td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right">{npc.cha}</td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{npc.personality}</td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={npcAssignments[npc.id] || ''}
                        onChange={(e) => onAssignNpc(npc.id, e.target.value)}
                        placeholder="Assign (e.g. Taverner)"
                        className="w-40 px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRecruit(npc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md transition-colors whitespace-nowrap"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        {recruitedId === npc.id ? 'Added' : 'Recruit'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
