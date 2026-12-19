import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dices,
  Eye,
  EyeOff,
  Map,
  Play,
  Plus,
  ScrollText,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { StoryCharacter, StoryGameState } from '../types';
import {
  B2_PREP_BACKGROUND_FULL,
  createCharacterFromPreGen,
  createDefaultStarterBand,
  createRolledCharacter,
} from '../data/storyGameData';
import { B2_PREGEN_NPCS, B2_RUMORS } from '../data/b2Reference';
import { rollRange } from '../utils/dice';
import { playGameSound } from '../utils/gameAudio';

interface StoryPrepWizardProps {
  game: StoryGameState;
  onUpdateGame: (updater: (prev: StoryGameState) => StoryGameState) => void;
  onBeginAdventure: () => void;
}

const PREP_STEPS: { step: 1 | 2 | 3 | 4; label: string }[] = [
  { step: 1, label: '01. Background & Floor Plan' },
  { step: 2, label: '02. Prepare Characters' },
  { step: 3, label: '03. Private Rumors (1d20)' },
  { step: 4, label: '04. Order of March & Caller' },
];

const CLASSES: StoryCharacter['charClass'][] = [
  'Fighter',
  'Cleric',
  'Magic-User',
  'Thief',
  'Dwarf',
  'Elf',
  'Halfling',
];

export const StoryPrepWizard: React.FC<StoryPrepWizardProps> = ({
  game,
  onUpdateGame,
  onBeginAdventure,
}) => {
  const [newClass, setNewClass] = useState<StoryCharacter['charClass']>('Fighter');
  const [newName, setNewName] = useState('');
  const [selectedPreGenId, setSelectedPreGenId] = useState<number>(1);
  const [revealedPrivateIds, setRevealedPrivateIds] = useState<Record<string, boolean>>({});

  const setStep = (step: 1 | 2 | 3 | 4) => {
    playGameSound('step', game.soundMuted);
    onUpdateGame((prev) => ({ ...prev, prepStep: step }));
  };

  const handleRollNewCharacter = () => {
    if (game.party.length >= 9) return;
    playGameSound('dice', game.soundMuted);
    const created = createRolledCharacter(newClass, newName, game.party.length);
    const startingGold = (rollRange(1, 6) + rollRange(1, 6) + rollRange(1, 6)) * 5;
    onUpdateGame((prev) => {
      const nextParty = [...prev.party, created];
      if (!nextParty.some((c) => c.isCaller)) nextParty[0].isCaller = true;
      if (!nextParty.some((c) => c.isMapper)) nextParty[Math.min(1, nextParty.length - 1)].isMapper = true;
      return {
        ...prev,
        party: nextParty,
        gold: prev.gold + Math.max(10, Math.round(startingGold / 2)),
      };
    });
    setNewName('');
  };

  const handleAddFromPreGen = () => {
    if (game.party.length >= 9) return;
    playGameSound('step', game.soundMuted);
    const created = createCharacterFromPreGen(selectedPreGenId, newName || undefined);
    onUpdateGame((prev) => {
      const nextParty = [...prev.party, created];
      if (!nextParty.some((c) => c.isCaller)) nextParty[0].isCaller = true;
      if (!nextParty.some((c) => c.isMapper)) nextParty[Math.min(1, nextParty.length - 1)].isMapper = true;
      return { ...prev, party: nextParty };
    });
    setNewName('');
  };

  const handleResetRecommendedBand = () => {
    playGameSound('dice', game.soundMuted);
    onUpdateGame((prev) => ({
      ...prev,
      party: createDefaultStarterBand(),
      gold: 75,
    }));
  };

  const handleRemoveCharacter = (id: string) => {
    onUpdateGame((prev) => {
      const filtered = prev.party.filter((c) => c.id !== id);
      if (filtered.length > 0 && !filtered.some((c) => c.isCaller)) {
        filtered[0] = { ...filtered[0], isCaller: true };
      }
      if (filtered.length > 0 && !filtered.some((c) => c.isMapper)) {
        filtered[Math.min(1, filtered.length - 1)] = {
          ...filtered[Math.min(1, filtered.length - 1)],
          isMapper: true,
        };
      }
      return { ...prev, party: filtered };
    });
  };

  const handleRollAllRumors = () => {
    playGameSound('dice', game.soundMuted);
    const used = new Set<number>();
    onUpdateGame((prev) => {
      const updatedParty = prev.party.map((char) => {
        let pick = rollRange(1, 20);
        let guard = 0;
        while (used.has(pick) && guard < 25) {
          pick = rollRange(1, 20);
          guard++;
        }
        used.add(pick);
        return { ...char, startingRumorId: pick, rumorShared: true };
      });
      const sharedIds = updatedParty
        .filter((c) => c.rumorShared && c.startingRumorId)
        .map((c) => c.startingRumorId as number);
      return {
        ...prev,
        party: updatedParty,
        discoveredRumorIds: Array.from(new Set([...prev.discoveredRumorIds, ...sharedIds])),
      };
    });
  };

  const handleToggleShareRumor = (charId: string) => {
    onUpdateGame((prev) => {
      const updatedParty = prev.party.map((c) =>
        c.id === charId ? { ...c, rumorShared: !c.rumorShared } : c
      );
      const sharedIds = updatedParty
        .filter((c) => c.rumorShared && c.startingRumorId)
        .map((c) => c.startingRumorId as number);
      return {
        ...prev,
        party: updatedParty,
        discoveredRumorIds: sharedIds,
      };
    });
  };

  const handleUpdateRank = (charId: string, rank: StoryCharacter['marchingRank']) => {
    onUpdateGame((prev) => ({
      ...prev,
      party: prev.party.map((c) => (c.id === charId ? { ...c, marchingRank: rank } : c)),
    }));
  };

  const handleSetCaller = (charId: string) => {
    onUpdateGame((prev) => ({
      ...prev,
      party: prev.party.map((c) => ({ ...c, isCaller: c.id === charId })),
    }));
  };

  const handleSetMapper = (charId: string) => {
    onUpdateGame((prev) => ({
      ...prev,
      party: prev.party.map((c) => ({ ...c, isMapper: c.id === charId })),
    }));
  };

  const frontCount = game.party.filter((c) => c.marchingRank === 'Front').length;
  const middleCount = game.party.filter((c) => c.marchingRank === 'Middle').length;
  const rearCount = game.party.filter((c) => c.marchingRank === 'Rear').length;
  const hasCleric = game.party.some((c) => c.charClass === 'Cleric');
  const hasArcane = game.party.some((c) => c.charClass === 'Magic-User' || c.charClass === 'Elf');
  const isSmallParty = game.party.length > 0 && game.party.length <= 3;

  return (
    <div className="space-y-6">
      {/* Preparation Header & Step Bar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Dungeon Module B2</span>
              <span aria-hidden="true">·</span>
              <span>Preparation for the Use of the Module (Page 5)</span>
              <span aria-hidden="true">·</span>
              <span>Greyhawk CY 576</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Prepare Your Adventuring Band
            </h1>
          </div>

          <button
            type="button"
            onClick={onBeginAdventure}
            disabled={game.party.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" />
            Skip to START:
          </button>
        </div>

        {/* 4-Step Segmented Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {PREP_STEPS.map((item) => {
            const active = game.prepStep === item.step;
            const completed = game.prepStep > item.step;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setStep(item.step)}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium rounded-lg border transition-colors text-left ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-200'
                    : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span className="truncate">{item.label}</span>
                {completed && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* STEP 1: BACKGROUND & GUILD HOUSE FLOOR PLAN */}
      {game.prepStep === 1 && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Step 1 of 4 · Read Background Aloud Before Character Creation
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-50">
                Background: The Realm &amp; the Borderlands
              </h2>
              <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                {B2_PREP_BACKGROUND_FULL}
              </div>
            </div>

            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Module Rule: After familiarizing yourself with the Keep&apos;s Guild House floor plan (#16), assemble 1–9
                characters (6–9 with at least one Cleric and Magic-User recommended; small bands of 2–3 receive family
                bequest magic gear), distribute private d20 rumors, set your Order of March, and begin at{' '}
                <strong className="text-slate-800 dark:text-slate-100">START:</strong> leading straight into the Guild House.
              </p>
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Next: Prepare Characters
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-900 dark:text-slate-100">16. Guild House Floor Plan</span>
              <span className="font-mono tabular-nums">1 sq = 2 ft</span>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-3 flex items-center justify-center min-h-[280px]">
              <img
                src="/assets/b2/map_guild_house.jpg"
                alt="Original TSR Module B2 Floor Plan for Area 16 Guild House"
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-[380px] object-contain rounded"
              />
            </div>
            <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              Your starting Keep hub after passing the Main Gate inspection at START:
            </div>
          </div>
        </section>
      )}

      {/* STEP 2: PREPARE CHARACTERS (ROLL 3d6 OR PICK B2 NPC LIST) */}
      {game.prepStep === 2 && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Character Recruitment Controls */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  Roll or Select Characters
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Roll new Basic D&amp;D heroes (3d6 in order) or select from the 20 module NPC stat blocks (personalities
                  omitted per B2 Preparation rules).
                </p>
              </div>

              <div className="space-y-3 pb-5 border-b border-slate-200 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200">Roll New 1st-Level Character</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    aria-label="Choose character class"
                    value={newClass}
                    onChange={(e) => setNewClass(e.target.value as StoryCharacter['charClass'])}
                    className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    {CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Character name (optional)"
                    className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleRollNewCharacter}
                  disabled={game.party.length >= 9}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Dices className="w-3.5 h-3.5" />
                  Roll 3d6 &amp; Add Hero
                </button>
              </div>

              <div className="space-y-3 pb-5 border-b border-slate-200 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  Or Pick from B2 Pre-Gen List (Page 24)
                </p>
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Select pre-generated B2 character"
                    value={selectedPreGenId}
                    onChange={(e) => setSelectedPreGenId(Number(e.target.value))}
                    className="flex-1 min-w-[200px] px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    {B2_PREGEN_NPCS.map((npc) => (
                      <option key={npc.id} value={npc.id}>
                        c#{npc.id} {npc.charClass} · STR {npc.str} INT {npc.int} WIS {npc.wis} DEX {npc.dex} CON {npc.con} CHA {npc.cha}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddFromPreGen}
                    disabled={game.party.length >= 9}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Select
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleResetRecommendedBand}
                  className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
                >
                  Load Recommended 6-Hero Band
                </button>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {game.party.length} / 9 max · {game.gold} gp
                </span>
              </div>
            </div>

            {/* Active Party Roster Table */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                    Current Adventuring Party
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {hasCleric ? 'Cleric included' : 'No Cleric yet'} · {hasArcane ? 'Arcane caster included' : 'No Magic-User/Elf yet'}
                    {isSmallParty ? ' · Small party bonus active: Dagger +1, 6 Magic Arrows +1 & Healing Potion' : ''}
                  </p>
                </div>
              </div>

              {game.party.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Add at least one character to begin the adventure.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-medium">Character</th>
                        <th className="py-2 px-2 font-medium">Class</th>
                        <th className="py-2 px-2 font-medium font-mono text-right">AC</th>
                        <th className="py-2 px-2 font-medium font-mono text-right">HP</th>
                        <th className="py-2 px-2 font-medium font-mono">Abilities (S/I/W/D/Co/Ch)</th>
                        <th className="py-2 pl-2 text-right font-medium">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {game.party.map((char) => (
                        <tr key={char.id}>
                          <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">{char.name}</td>
                          <td className="py-2.5 px-2 text-slate-600 dark:text-slate-300">{char.charClass}</td>
                          <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-800 dark:text-slate-200">
                            {char.ac}
                          </td>
                          <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-800 dark:text-slate-200">
                            {char.maxHp}
                          </td>
                          <td className="py-2.5 px-2 font-mono tabular-nums text-slate-600 dark:text-slate-400">
                            {char.str}/{char.int}/{char.wis}/{char.dex}/{char.con}/{char.cha}
                          </td>
                          <td className="py-2.5 pl-2 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveCharacter(char.id)}
                              aria-label={`Remove ${char.name}`}
                              className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded"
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

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  disabled={game.party.length === 0}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 rounded-lg"
                >
                  Next: Private Rumors
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* STEP 3: PRIVATE STARTING RUMORS (1d20 EACH) */}
      {game.prepStep === 3 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <ScrollText className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                Private Starting Rumors (Roll 1d20 per Player)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                Before entering the Keep, each character privately hears one rumor about the Caves of Chaos (some true,
                some false!). Decide whether each character shares their rumor with the band or keeps it secret.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRollAllRumors}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg whitespace-nowrap shrink-0"
            >
              <Dices className="w-4 h-4" />
              Roll 1d20 for Each Hero
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {game.party.map((char) => {
              const rumor = B2_RUMORS.find((r) => r.id === char.startingRumorId);
              const isVisible = revealedPrivateIds[char.id] ?? true;
              return (
                <div
                  key={char.id}
                  className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {char.name}{' '}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400">· {char.charClass}</span>
                    </div>
                    {rumor && (
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        d20: {rumor.id}
                      </span>
                    )}
                  </div>

                  {rumor ? (
                    <>
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {isVisible ? `“${rumor.text}”` : 'Private rumor hidden — click Reveal to read.'}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedPrivateIds((prev) => ({ ...prev, [char.id]: !isVisible }))
                          }
                          className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                        >
                          {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {isVisible ? 'Hide' : 'Reveal'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleShareRumor(char.id)}
                          className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                            char.rumorShared
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {char.rumorShared ? 'Shared with Party' : 'Kept Secret'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      Click &ldquo;Roll 1d20 for Each Hero&rdquo; to assign starting rumors.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg"
            >
              Next: Order of March &amp; Caller
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 4: ORDER OF MARCH, CALLER, MAPPER & START */}
      {game.prepStep === 4 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              Order of March, Party Caller &amp; Mapper
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
              In a 10&apos; corridor, two adventurers stand side-by-side in each rank (three if using small weapons). Designate
              one Caller to speak for the group at the Keep gate and in dungeons, and one Mapper to track compass bearings.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-2.5">
              {game.party.map((char) => (
                <div
                  key={char.id}
                  className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-lg flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {char.name}{' '}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                        · {char.charClass} · AC {char.ac} · {char.maxHp} hp
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {char.weapon} ({char.weaponDmg}) · {char.armor}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      {(['Front', 'Middle', 'Rear'] as const).map((rank) => (
                        <button
                          key={rank}
                          type="button"
                          onClick={() => handleUpdateRank(char.id, rank)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                            char.marchingRank === rank
                              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          {rank}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSetCaller(char.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                        char.isCaller
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {char.isCaller ? 'Caller ✓' : 'Set Caller'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSetMapper(char.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                        char.isMapper
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {char.isMapper ? 'Mapper ✓' : 'Set Mapper'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Marching Diagram & Supplies Summary */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                  10&apos; Corridor Formation
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Front Rank (Pit / Melee)</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{frontCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Middle Rank</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{middleCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Rear Rank (Guard / Magic)</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{rearCount}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2 text-xs">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Map className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                  Starting Expedition Kit
                </h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  Treasury <span className="font-mono tabular-nums">{game.gold} gp</span> ·{' '}
                  {game.supplies.torches} Torches · {game.supplies.oilFlasks} Oil Flasks · {game.supplies.rations} Rations ·
                  10&apos; Wooden Pole · 50&apos; Rope · {game.supplies.ironSpikes} Iron Spikes ·{' '}
                  {game.supplies.healingPotions} Healing Potion
                </p>
                {isSmallParty && (
                  <p className="text-blue-700 dark:text-blue-300 font-medium">
                    Small-party bequest bonus: +Dagger +1, +6 Magic Arrows +1, +1 Healing Potion will be granted at START:!
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>

            <button
              type="button"
              onClick={onBeginAdventure}
              disabled={game.party.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              Start Adventure at START: (Gate &rarr; Guild House #16)
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
