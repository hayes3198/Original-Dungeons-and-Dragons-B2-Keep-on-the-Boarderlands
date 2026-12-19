import React, { useMemo, useState } from 'react';
import {
  Beer,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Coins,
  Dices,
  MapPin,
  Plus,
  Search,
  Shield,
  Swords,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { CreatureStatBlock, GreyhawkDate, KeepResident, PartyMember } from '../types';
import {
  BASIC_CHA_RETAINERS,
  BASIC_KEEP_SPELLS,
  BASIC_REACTION_TABLE,
  GREYHAWK_KEEP_RESIDENTS,
  GREYHAWK_MERCENARY_NAMES,
  GREYHAWK_MONTHS,
  GREYHAWK_SETTING_BRIEF,
  GREYHAWK_WANDERER_TEMPLATES,
  GREYHAWK_WEEKDAYS,
} from '../data/greyhawkKeep';
import { rollRange } from '../utils/dice';

interface KeepPopulationViewProps {
  customResidents: KeepResident[];
  greyhawkDate: GreyhawkDate;
  onAdvanceDate: (days: number) => void;
  onAddCustomResident: (resident: KeepResident) => void;
  onDeleteCustomResident: (id: string) => void;
  onAddCreaturesToCombat: (creatures: CreatureStatBlock[], sourceLabel: string) => void;
  onRecruitPartyMember: (member: PartyMember) => void;
  onJumpToKeepMap: () => void;
}

interface TavernCrowdResult {
  patronCount: number;
  mercenaries: {
    id: string;
    name: string;
    hp: number;
    morale: number;
    wageGeared: string;
    wageUngeared: string;
  }[];
  vipsPresent: { name: string; area: string; note: string }[];
  wanderer: {
    name: string;
    charClass: string;
    ac: number;
    hp: number;
    gear: string;
    alignment: 'Lawful' | 'Neutral' | 'Chaotic';
    willingToJoin: boolean;
  } | null;
}

function interpretReaction(total: number): { label: string; tone: string } {
  if (total <= 2) return { label: 'Immediate Attack', tone: 'text-red-700 dark:text-red-400' };
  if (total <= 5) return { label: 'Hostile / Unfriendly', tone: 'text-amber-700 dark:text-amber-400' };
  if (total <= 8) return { label: 'Uncertain / Cautious', tone: 'text-slate-700 dark:text-slate-300' };
  if (total <= 11) return { label: 'Friendly / Receptive', tone: 'text-emerald-700 dark:text-emerald-400' };
  return { label: 'Enthusiastic Ally', tone: 'text-blue-700 dark:text-blue-400' };
}

export const KeepPopulationView: React.FC<KeepPopulationViewProps> = ({
  customResidents,
  greyhawkDate,
  onAdvanceDate,
  onAddCustomResident,
  onDeleteCustomResident,
  onAddCreaturesToCombat,
  onRecruitPartyMember,
  onJumpToKeepMap,
}) => {
  const [subTab, setSubTab] = useState<'directory' | 'tavern' | 'greyhawk' | 'rulebook'>('directory');
  const [zoneFilter, setZoneFilter] = useState<'All' | KeepResident['zone']>('All');
  const [alignFilter, setAlignFilter] = useState<'All' | KeepResident['alignment']>('All');
  const [query, setQuery] = useState('');
  const [chaMod, setChaMod] = useState<number>(0);
  const [reactions, setReactions] = useState<Record<string, { raw: number; total: number; label: string; tone: string }>>(
    {}
  );
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Custom Resident Form
  const [newName, setNewName] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newAreaCode, setNewAreaCode] = useState('15');
  const [newZone, setNewZone] = useState<KeepResident['zone']>('Outer Bailey');
  const [newAlign, setNewAlign] = useState<KeepResident['alignment']>('Lawful');
  const [newDeity, setNewDeity] = useState('St. Cuthbert');
  const [newHook, setNewHook] = useState('');

  // Tavern Generator State
  const [tavernCrowd, setTavernCrowd] = useState<TavernCrowdResult | null>(null);
  const [hiredIds, setHiredIds] = useState<string[]>([]);

  const allResidents = useMemo(
    () => [...GREYHAWK_KEEP_RESIDENTS, ...customResidents],
    [customResidents]
  );

  const filteredResidents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allResidents.filter((r) => {
      if (zoneFilter !== 'All' && r.zone !== zoneFilter) return false;
      if (alignFilter !== 'All' && r.alignment !== alignFilter) return false;
      if (!q) return true;
      return [
        r.name,
        r.title,
        r.areaCode,
        r.areaName,
        r.deity,
        r.origin,
        r.personality,
        r.equipmentOrSpells,
        r.dmSecretOrHook,
        r.preGenKey || '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [allResidents, zoneFilter, alignFilter, query]);

  const currentMonth = GREYHAWK_MONTHS[greyhawkDate.monthIndex] || GREYHAWK_MONTHS[5];
  const weekday = GREYHAWK_WEEKDAYS[(greyhawkDate.dayOfMonth - 1) % 7];
  const isMarketDay = weekday === 'Freeday' || currentMonth.isFestival;
  const isChapelDay = weekday === 'Godsday';

  const handleRollReaction = (residentId: string) => {
    const raw = rollRange(1, 6) + rollRange(1, 6);
    const total = Math.max(2, Math.min(12, raw + chaMod));
    const { label, tone } = interpretReaction(total);
    setReactions((prev) => ({ ...prev, [residentId]: { raw, total, label, tone } }));
  };

  const handleSendResidentToCombat = (r: KeepResident) => {
    onAddCreaturesToCombat(
      [
        {
          name: r.name,
          count: 1,
          ac: r.ac,
          hdOrLevel: r.charClass,
          hp: r.hp,
          attacks: '1',
          damage: r.damage,
          morale: r.morale,
          notes: r.equipmentOrSpells,
        },
      ],
      `Keep #${r.areaCode}: ${r.areaName}`
    );
    setAddedFeedback(r.id);
    setTimeout(() => setAddedFeedback(null), 1800);
  };

  const handleCreateResident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item: KeepResident = {
      id: `custom-res-${Date.now()}`,
      name: newName.trim(),
      title: newTitle.trim() || 'Keep Resident',
      areaCode: newAreaCode.trim() || '13',
      areaId: `keep-${newAreaCode.trim() || '13'}`,
      areaName: `Keep Area ${newAreaCode.trim() || '13'}`,
      zone: newZone,
      charClass: 'Normal Man / NPC',
      alignment: newAlign,
      ac: 9,
      hp: 4,
      damage: '1-6',
      morale: 7,
      deity: newDeity.trim() || 'Fharlanghn',
      origin: 'Yeomanry Borderlands',
      personality: 'Custom Greyhawk NPC',
      equipmentOrSpells: 'Standard traveling gear',
      dmSecretOrHook: newHook.trim() || 'Local contact inside the Keep.',
      isCustom: true,
    };
    onAddCustomResident(item);
    setNewName('');
    setNewTitle('');
    setNewHook('');
    setShowAddForm(false);
  };

  const handleRollTavernCrowd = () => {
    // Module B2 Area 15 exact rules:
    // 4-16 (4d4) patrons; 50% chance 2-5 (d4+1) mercenaries; 10% chance each VIP
    const patronCount = rollRange(1, 4) + rollRange(1, 4) + rollRange(1, 4) + rollRange(1, 4);
    const hasMercs = rollRange(1, 100) <= 50;
    const mercCount = hasMercs ? rollRange(1, 4) + 1 : 0;
    const shuffledNames = [...GREYHAWK_MERCENARY_NAMES].sort(() => Math.random() - 0.5);
    const mercenaries = Array.from({ length: mercCount }, (_, i) => ({
      id: `merc-${Date.now()}-${i}`,
      name: shuffledNames[i % shuffledNames.length],
      hp: 5,
      morale: 7,
      wageGeared: '1 sp/day + gear & board',
      wageUngeared: '1 gp/day (no gear purchased)',
    }));

    const vipPool = [
      { name: 'Corporal Torin Grimsby', area: 'Area 3', note: 'Off-duty Watch Corporal (F2, Sword +1); gruff but admires brave fighters.' },
      { name: 'Captain Alaric Thorne', area: 'Area 12', note: 'Watch Tower Captain (F3, Sword +2); friendly and trusting.' },
      { name: 'Bailiff Sir Roderic Vance', area: 'Area 6', note: 'Outer Bailey Bailiff (F3); listening for news of frontier threats.' },
      { name: 'Father Malakor "the Pious"', area: 'Area 7b', note: 'CHAOTIC SPY! Eager to buy drinks and volunteer to join expeditions.' },
      { name: `${rollRange(2, 4)} Off-Duty Watchmen`, area: 'Area 12', note: 'F1 guards swapping stories about eastern goblin patrols.' },
      { name: 'Sergeant "Iron" Magnus Crag', area: 'Area 18', note: 'Inner Gate Sergeant (F2, STR 17); loves drinking and arm-wrestling.' },
    ];
    const vipsPresent = vipPool.filter(() => rollRange(1, 100) <= 10);

    let wanderer: TavernCrowdResult['wanderer'] = null;
    if (rollRange(1, 100) <= 10) {
      const tpl = GREYHAWK_WANDERER_TEMPLATES[Math.floor(Math.random() * GREYHAWK_WANDERER_TEMPLATES.length)];
      const chaoticRoll = rollRange(1, 6) === 1;
      wanderer = {
        ...tpl,
        alignment: chaoticRoll ? 'Chaotic' : rollRange(1, 2) === 1 ? 'Lawful' : 'Neutral',
        willingToJoin: rollRange(1, 100) <= 75,
      };
    }

    setTavernCrowd({ patronCount, mercenaries, vipsPresent, wanderer });
    setHiredIds([]);
  };

  const handleHireMerc = (merc: TavernCrowdResult['mercenaries'][number]) => {
    onRecruitPartyMember({
      id: merc.id,
      name: merc.name,
      charClass: 'Man-at-Arms',
      level: 1,
      ac: 6,
      hp: merc.hp,
      maxHp: merc.hp,
      xp: 0,
      role: 'Retainer',
      marchingRank: 'Front',
      notes: 'Hired at The Boar & Flagon · Leather, shield, sword, dagger (1 sp/day + gear)',
    });
    setHiredIds((prev) => [...prev, merc.id]);
  };

  const handleHireWanderer = (w: NonNullable<TavernCrowdResult['wanderer']>) => {
    onRecruitPartyMember({
      id: `wanderer-${Date.now()}`,
      name: w.name,
      charClass: w.charClass,
      level: w.charClass.includes('3') ? 3 : 2,
      ac: w.ac,
      hp: w.hp,
      maxHp: w.hp,
      xp: 0,
      role: 'Retainer',
      marchingRank: 'Front',
      notes: `Greyhawk Wanderer (${w.alignment}) · 25% treasure share · ${w.gear}`,
    });
    setHiredIds((prev) => [...prev, 'wanderer']);
  };

  return (
    <div className="space-y-5">
      {/* Greyhawk Campaign Date & Setting Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">World of Greyhawk</span>
            <span aria-hidden="true">·</span>
            <span>{GREYHAWK_SETTING_BRIEF.region}</span>
            <span aria-hidden="true">·</span>
            <span>{allResidents.length} Named Households</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            Populated Keep Roster & Greyhawk Lore
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Every Keep post (Areas 1–27 & all 5 South Wall apartments) keyed to Basic D&D rules, B2 c#1–20 traits, and CY 576 Greyhawk factions.
          </p>
        </div>

        {/* Interactive Greyhawk Calendar Control */}
        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-3 flex flex-wrap items-center gap-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              <span>{currentMonth.season}</span>
              {isMarketDay && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">Fountain Market Day</span>
                </>
              )}
              {isChapelDay && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-700 dark:text-blue-400 font-medium">St. Cuthbert Services</span>
                </>
              )}
            </div>
            <p className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {weekday}, {greyhawkDate.dayOfMonth} {currentMonth.name}, CY {greyhawkDate.year}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAdvanceDate(1)}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
            >
              +1 Day
            </button>
            <button
              type="button"
              onClick={() => onAdvanceDate(7)}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
            >
              +1 Week
            </button>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(
            [
              { id: 'directory', label: `Keep Directory (${allResidents.length})` },
              { id: 'tavern', label: 'Tavern & Hirelings (#15)' },
              { id: 'greyhawk', label: 'Greyhawk Factions & Coins' },
              { id: 'rulebook', label: 'Basic D&D Reaction & Spells' },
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

        <button
          type="button"
          onClick={onJumpToKeepMap}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <MapPin className="w-3.5 h-3.5" />
          Open Map of the Keep
        </button>
      </div>

      {/* TAB 1: POPULATED KEEP DIRECTORY */}
      {subTab === 'directory' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by Keep zone"
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value as 'All' | KeepResident['zone'])}
                className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Keep Zones</option>
                <option value="Outer Bailey">Outer Bailey</option>
                <option value="South Wall Apartments">South Wall Apartments (5)</option>
                <option value="Inner Bailey">Inner Bailey</option>
                <option value="Keep Fortress">Keep Fortress</option>
              </select>

              <select
                aria-label="Filter by alignment"
                value={alignFilter}
                onChange={(e) => setAlignFilter(e.target.value as 'All' | KeepResident['alignment'])}
                className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Alignments</option>
                <option value="Lawful">Lawful</option>
                <option value="Neutral">Neutral</option>
                <option value="Chaotic">Chaotic</option>
              </select>

              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 ml-1">
                <span>Party CHA Mod:</span>
                <select
                  value={chaMod}
                  onChange={(e) => setChaMod(parseInt(e.target.value, 10))}
                  className="px-2 py-1.5 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                >
                  <option value={-2}>-2</option>
                  <option value={-1}>-1</option>
                  <option value={0}>0</option>
                  <option value={1}>+1</option>
                  <option value={2}>+2</option>
                </select>
              </label>
            </div>

            <div className="flex items-center gap-2 flex-1 justify-end min-w-[240px]">
              <div className="relative flex-1 max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search NPC, deity, spell, area..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add NPC
              </button>
            </div>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateResident}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-6 gap-3"
            >
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="NPC Name (e.g. Brother Odo)"
                className="sm:col-span-2 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Occupation / Role"
                className="sm:col-span-2 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={newAreaCode}
                onChange={(e) => setNewAreaCode(e.target.value)}
                placeholder="Area # (1-27)"
                className="px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <select
                value={newZone}
                onChange={(e) => setNewZone(e.target.value as KeepResident['zone'])}
                className="px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="Outer Bailey">Outer Bailey</option>
                <option value="South Wall Apartments">South Wall</option>
                <option value="Inner Bailey">Inner Bailey</option>
                <option value="Keep Fortress">Keep Fortress</option>
              </select>
              <select
                value={newAlign}
                onChange={(e) => setNewAlign(e.target.value as KeepResident['alignment'])}
                className="px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="Lawful">Lawful</option>
                <option value="Neutral">Neutral</option>
                <option value="Chaotic">Chaotic</option>
              </select>
              <input
                type="text"
                value={newDeity}
                onChange={(e) => setNewDeity(e.target.value)}
                placeholder="Greyhawk Deity"
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={newHook}
                onChange={(e) => setNewHook(e.target.value)}
                placeholder="Plot hook, secret, or rumor they know..."
                className="sm:col-span-3 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                className="px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
              >
                Save Resident
              </button>
            </form>
          )}

          {/* Residents List */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
            {filteredResidents.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No Keep inhabitants match your current filter.
              </div>
            ) : (
              filteredResidents.map((r) => {
                const reaction = reactions[r.id];
                return (
                  <div key={r.id} className="p-5 space-y-2.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                            Area #{r.areaCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{r.areaName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{r.zone}</span>
                          {r.preGenKey && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-slate-700 dark:text-slate-300">B2 {r.preGenKey}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              r.alignment === 'Chaotic'
                                ? 'text-red-700 dark:text-red-400 font-medium'
                                : r.alignment === 'Lawful'
                                ? 'text-blue-700 dark:text-blue-400 font-medium'
                                : 'text-slate-600 dark:text-slate-300 font-medium'
                            }
                          >
                            {r.alignment}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                          {r.name}{' '}
                          <span className="text-sm font-normal text-slate-500 dark:text-slate-400">— {r.title}</span>
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRollReaction(r.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
                        >
                          <Dices className="w-3.5 h-3.5" />
                          Reaction (2d6)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendResidentToCombat(r)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors whitespace-nowrap"
                        >
                          {addedFeedback === r.id ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              In Combat
                            </>
                          ) : (
                            <>
                              <Swords className="w-3.5 h-3.5" />
                              Combat
                            </>
                          )}
                        </button>
                        {r.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomResident(r.id)}
                            aria-label={`Delete ${r.name}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      <span>{r.charClass}</span>
                      <span>AC {r.ac}</span>
                      <span>HP {r.hp}</span>
                      <span>Dmg {r.damage}</span>
                      <span>ML {r.morale}</span>
                      <span className="font-sans">
                        Deity: <strong className="font-medium text-slate-800 dark:text-slate-200">{r.deity}</strong>
                      </span>
                      <span className="font-sans">Origin: {r.origin}</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs leading-relaxed pt-1">
                      <p className="text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">Roleplay & Gear:</span>{' '}
                        {r.personality} {r.equipmentOrSpells}
                      </p>
                      <p className="text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">DM Hook / Secret:</span>{' '}
                        {r.dmSecretOrHook}
                      </p>
                    </div>

                    {reaction && (
                      <div className="pt-1 text-xs flex items-center gap-2">
                        <span className="font-mono tabular-nums text-slate-500">
                          2d6 Reaction Roll: {reaction.raw}
                          {chaMod !== 0 ? ` (${chaMod > 0 ? `+${chaMod}` : chaMod} CHA) = ${reaction.total}` : ''}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${reaction.tone}`}>{reaction.label}</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TAVERN & HIRELING GENERATOR (AREA 15) */}
      {subTab === 'tavern' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <Beer className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                The Boar & Flagon — Live Tavern Crowd & Mercenary Generator (Area 15)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Uses the exact B2 rulebook table: rolls 4d4 patrons, checks 50% chance for d4+1 hireable men-at-arms (buy them a drink before negotiating!), and checks all seven 10% VIP appearances including a 2nd/3rd-level Greyhawk Wanderer.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRollTavernCrowd}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Dices className="w-4 h-4" />
              Roll Tavern Crowd Now
            </button>
          </div>

          {!tavernCrowd ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Ready to see who is drinking at The Boar & Flagon tonight?
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click &ldquo;Roll Tavern Crowd Now&rdquo; whenever the party enters Area 15 to hire mercenaries or gather rumors from Oswald Barrelbelly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Mercenaries for Hire */}
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      Mercenary Men-at-Arms Seeking Work
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Total patrons currently in tavern:{' '}
                      <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {tavernCrowd.patronCount}
                      </span>{' '}
                      (4d4)
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {tavernCrowd.mercenaries.length} available
                  </span>
                </div>

                {tavernCrowd.mercenaries.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-6">
                    No mercenaries are currently seeking work this shift (failed 50% roll). Check back tomorrow evening or ask Oswald to put the word out.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {tavernCrowd.mercenaries.map((m) => {
                      const hired = hiredIds.includes(m.id);
                      return (
                        <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{m.name}</p>
                            <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              F1 · AC 6 (Leather & Shield) · HP {m.hp} · Sword & Dagger · ML {m.morale}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {m.wageGeared} — or {m.wageUngeared}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={hired}
                            onClick={() => handleHireMerc(m)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:bg-emerald-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            {hired ? 'Hired to Party' : 'Hire Retainer'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* VIPs & Greyhawk Wanderer */}
              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    Notable Keep VIPs Present (10% each)
                  </h3>
                  {tavernCrowd.vipsPresent.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Only regular townsfolk and caravan hands are drinking right now.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {tavernCrowd.vipsPresent.map((v) => (
                        <li key={v.name} className="py-2.5 space-y-0.5">
                          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {v.name} <span className="font-normal text-slate-500">· {v.area}</span>
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">{v.note}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    Greyhawk Wanderer (10% chance)
                  </h3>
                  {!tavernCrowd.wanderer ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No seasoned wandering adventurer is visiting the tavern right now.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                          {tavernCrowd.wanderer.name}
                        </p>
                        <p className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {tavernCrowd.wanderer.charClass} · AC {tavernCrowd.wanderer.ac} · HP {tavernCrowd.wanderer.hp} ·{' '}
                          <span
                            className={
                              tavernCrowd.wanderer.alignment === 'Chaotic'
                                ? 'text-red-700 dark:text-red-400 font-semibold'
                                : ''
                            }
                          >
                            {tavernCrowd.wanderer.alignment}
                          </span>
                        </p>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300">{tavernCrowd.wanderer.gear}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {tavernCrowd.wanderer.willingToJoin
                          ? 'Willing to join an expedition for a 25% share of recovered treasure.'
                          : 'Declines to join right now—resting after a recent borderland foray.'}
                      </p>
                      {tavernCrowd.wanderer.willingToJoin && (
                        <button
                          type="button"
                          disabled={hiredIds.includes('wanderer')}
                          onClick={() => handleHireWanderer(tavernCrowd.wanderer!)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:bg-emerald-700 rounded-lg transition-colors"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          {hiredIds.includes('wanderer') ? 'Joined Party' : 'Recruit Wanderer (25% Share)'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GREYHAWK FACTIONS & COINAGE */}
      {subTab === 'greyhawk' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{GREYHAWK_SETTING_BRIEF.era}</span>
                <span aria-hidden="true">·</span>
                <span>{GREYHAWK_SETTING_BRIEF.region}</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                World of Greyhawk Placement & Factions
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {GREYHAWK_SETTING_BRIEF.summary}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-300">Nearby Trade Links:</strong>{' '}
                {GREYHAWK_SETTING_BRIEF.nearbySettlements}
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
              {GREYHAWK_SETTING_BRIEF.factions.map((fac) => (
                <div key={fac.name} className="py-4 space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{fac.name}</h3>
                    <span className="text-xs text-blue-700 dark:text-blue-400 font-medium">{fac.patron}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Leader: {fac.leader}</p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-0.5">{fac.goal}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                  <Coins className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Greyhawk Regional Coinage
                </h3>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 px-4 font-medium">Basic D&D</th>
                    <th className="py-2.5 px-3 font-medium">Greyhawk Name</th>
                    <th className="py-2.5 px-4 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {GREYHAWK_SETTING_BRIEF.coinage.map((c) => (
                    <tr key={c.standard}>
                      <td className="py-2.5 px-4 font-mono text-slate-900 dark:text-slate-100">{c.standard}</td>
                      <td className="py-2.5 px-3 font-medium text-blue-700 dark:text-blue-400">{c.greyhawk}</td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">{c.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Common Year Calendar Rhythm
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Greyhawk uses 12 months of 28 days separated by four 7-day festivals (Needfest, Growfest, Richfest, Brewfest). In the Keep, <strong>Freedays</strong> and festival weeks bring Yeomanry farmers to Fountain Square (Area 13), while <strong>Godsdays</strong> draw the garrison to Father Anselm&apos;s sermons at the Chapel of St. Cuthbert (Area 17).
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-xs pt-1">
                {GREYHAWK_MONTHS.map((m, idx) => (
                  <div
                    key={m.name}
                    className={`px-2.5 py-1.5 rounded flex items-center justify-between ${
                      idx === greyhawkDate.monthIndex
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 font-semibold'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      {idx === greyhawkDate.monthIndex && <ChevronRight className="w-3 h-3" />}
                      {m.name}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums">{m.days}d</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BASIC D&D RULEBOOK MECHANICS & SPELLS */}
      {subTab === 'rulebook' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 2d6 NPC Reaction Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Basic D&D NPC & Monster Reaction Table (2d6)
                </h3>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 px-4 font-medium w-16">2d6</th>
                    <th className="py-2.5 px-3 font-medium">Reaction</th>
                    <th className="py-2.5 px-4 font-medium">Effect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {BASIC_REACTION_TABLE.map((row) => (
                    <tr key={row.roll}>
                      <td className="py-2.5 px-4 font-mono font-semibold tabular-nums">{row.roll}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">{row.result}</td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">{row.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Charisma Retainer Loyalty Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Charisma Adjustments & Retainer Limits (Basic Rules)
                </h3>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 px-4 font-medium">Charisma</th>
                    <th className="py-2.5 px-3 font-medium text-center">Reaction Mod</th>
                    <th className="py-2.5 px-3 font-medium text-center">Max Retainers</th>
                    <th className="py-2.5 px-4 font-medium text-right">Base Morale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {BASIC_CHA_RETAINERS.map((row) => (
                    <tr key={row.cha}>
                      <td className="py-2.5 px-4 font-mono font-semibold tabular-nums">{row.cha}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-center">{row.reactMod}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-center">{row.maxRetainers}</td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-right">{row.morale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Keep NPC Spellbook Reference */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                Keep NPC Spellbook Reference (Basic D&D Rulebook)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 px-4 font-medium">Spell</th>
                    <th className="py-2.5 px-3 font-medium">Class / Level</th>
                    <th className="py-2.5 px-3 font-medium">Range</th>
                    <th className="py-2.5 px-3 font-medium">Duration</th>
                    <th className="py-2.5 px-4 font-medium">Effect & Keep Casters</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {BASIC_KEEP_SPELLS.map((sp) => (
                    <tr key={sp.name}>
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {sp.name}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {sp.caster}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums whitespace-nowrap">{sp.range}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums whitespace-nowrap">{sp.duration}</td>
                      <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 leading-relaxed">{sp.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
