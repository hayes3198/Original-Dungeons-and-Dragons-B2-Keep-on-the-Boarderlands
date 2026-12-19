import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Castle,
  Compass,
  Dices,
  FileText,
  Map,
  Menu,
  Moon,
  Play,
  Plus,
  ScrollText,
  Sun,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  Campaign,
  Combatant,
  CreatureStatBlock,
  DiceRoll,
  GreyhawkDate,
  KeepResident,
  LocationStatus,
  PartyMember,
  PreGenNpc,
  SessionNote,
  StoryGameState,
} from './types';
import { INITIAL_CAMPAIGNS } from './data/campaigns';
import { DEFAULT_GREYHAWK_NPC_ASSIGNMENTS, GREYHAWK_MONTHS } from './data/greyhawkKeep';
import { createInitialStoryState } from './data/storyGameData';
import { StoryGameView } from './components/StoryGameView';
import { OverviewView } from './components/OverviewView';
import { AtlasView } from './components/AtlasView';
import { LocationsView } from './components/LocationsView';
import { KeepPopulationView } from './components/KeepPopulationView';
import { RumorsNpcsView } from './components/RumorsNpcsView';
import { CombatTablesView } from './components/CombatTablesView';
import { PartyRulesView } from './components/PartyRulesView';
import { PdfViewerView } from './components/PdfViewerView';
import { DiceDrawer } from './components/DiceDrawer';
import { NewCampaignModal } from './components/NewCampaignModal';
import { rollRange } from './utils/dice';

type NavTab = 'story' | 'overview' | 'atlas' | 'locations' | 'keep-roster' | 'rumors' | 'combat' | 'party' | 'pdf';

const STORAGE_KEY = 'borderlands_campaign_atlas_v1';
const DEFAULT_GREYHAWK_DATE: GreyhawkDate = { dayOfMonth: 4, monthIndex: 5, year: 576 };

const DEFAULT_PARTY: PartyMember[] = [
  {
    id: 'starter-1',
    name: 'Aldric',
    charClass: 'Fighter',
    level: 1,
    ac: 4,
    hp: 8,
    maxHp: 8,
    xp: 0,
    role: 'PC',
    marchingRank: 'Front',
    notes: 'Caller · Chain mail, shield, sword',
  },
  {
    id: 'starter-2',
    name: 'Sister Maren',
    charClass: 'Cleric',
    level: 1,
    ac: 4,
    hp: 6,
    maxHp: 6,
    xp: 0,
    role: 'PC',
    marchingRank: 'Front',
    notes: 'Mace, holy symbol, oil flasks',
  },
  {
    id: 'starter-3',
    name: 'Talia',
    charClass: 'Thief',
    level: 1,
    ac: 7,
    hp: 4,
    maxHp: 4,
    xp: 0,
    role: 'PC',
    marchingRank: 'Middle',
    notes: 'Mapper · 10\' pole, thieves\' tools, short bow',
  },
  {
    id: 'starter-4',
    name: 'Vesper',
    charClass: 'Magic-User',
    level: 1,
    ac: 9,
    hp: 4,
    maxHp: 4,
    xp: 0,
    role: 'PC',
    marchingRank: 'Rear',
    notes: 'Spell prepared: Sleep · 6 torches',
  },
];

interface PersistedState {
  customCampaigns: Campaign[];
  activeCampaignId: string;
  locationStatuses: Record<string, LocationStatus>;
  locationNotes: Record<string, string>;
  revealedRumors: Record<string, number[]>;
  npcAssignments: Record<number, string>;
  party: PartyMember[];
  combatants: Combatant[];
  sessionNotes: Record<string, SessionNote[]>;
  diceHistory: DiceRoll[];
  customResidents: KeepResident[];
  greyhawkDate: GreyhawkDate;
  darkMode: boolean;
  storyGame: StoryGameState;
}

function loadState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'story', label: 'Play Adventure', icon: Play },
  { id: 'overview', label: 'Overview', icon: BookOpen },
  { id: 'atlas', label: 'Interactive Atlas', icon: Map },
  { id: 'locations', label: 'Locations & Rooms', icon: Compass },
  { id: 'keep-roster', label: 'Keep Roster & Lore', icon: Castle },
  { id: 'rumors', label: 'Rumors & NPCs', icon: ScrollText },
  { id: 'combat', label: 'Combat & Tables', icon: Swords },
  { id: 'party', label: 'Party & Market', icon: Users },
  { id: 'pdf', label: 'Module PDF', icon: FileText },
];

export default function App() {
  const initial = useMemo(() => loadState(), []);

  const [customCampaigns, setCustomCampaigns] = useState<Campaign[]>(initial.customCampaigns || []);
  const [activeCampaignId, setActiveCampaignId] = useState<string>(
    initial.activeCampaignId || INITIAL_CAMPAIGNS[0].id
  );
  const [activeTab, setActiveTab] = useState<NavTab>('story');
  const [atlasFocusMapId, setAtlasFocusMapId] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [diceOpen, setDiceOpen] = useState(false);
  const [newCampaignOpen, setNewCampaignOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(initial.darkMode ?? false);

  const [locationStatuses, setLocationStatuses] = useState<Record<string, LocationStatus>>(
    initial.locationStatuses || { 'keep-1': 'explored', 'keep-14': 'explored', 'keep-15': 'explored' }
  );
  const [locationNotes, setLocationNotes] = useState<Record<string, string>>(initial.locationNotes || {});
  const [revealedRumorsByCampaign, setRevealedRumorsByCampaign] = useState<Record<string, number[]>>(
    initial.revealedRumors || { 'b2-keep-on-the-borderlands': [3, 13] }
  );
  const [npcAssignments, setNpcAssignments] = useState<Record<number, string>>({
    ...DEFAULT_GREYHAWK_NPC_ASSIGNMENTS,
    ...(initial.npcAssignments || {}),
  });
  const [customResidents, setCustomResidents] = useState<KeepResident[]>(initial.customResidents || []);
  const [greyhawkDate, setGreyhawkDate] = useState<GreyhawkDate>(initial.greyhawkDate || DEFAULT_GREYHAWK_DATE);
  const [party, setParty] = useState<PartyMember[]>(initial.party || DEFAULT_PARTY);
  const [combatants, setCombatants] = useState<Combatant[]>(initial.combatants || []);
  const [sessionNotesByCampaign, setSessionNotesByCampaign] = useState<Record<string, SessionNote[]>>(
    initial.sessionNotes || {}
  );
  const [diceHistory, setDiceHistory] = useState<DiceRoll[]>(initial.diceHistory || []);
  const [storyGame, setStoryGame] = useState<StoryGameState>(() =>
    initial.storyGame ? { ...createInitialStoryState(), ...initial.storyGame } : createInitialStoryState()
  );

  const allCampaigns = useMemo(() => [...INITIAL_CAMPAIGNS, ...customCampaigns], [customCampaigns]);
  const activeCampaign = useMemo(
    () => allCampaigns.find((c) => c.id === activeCampaignId) || allCampaigns[0],
    [allCampaigns, activeCampaignId]
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Persist workspace state
  useEffect(() => {
    try {
      const payload: PersistedState = {
        customCampaigns,
        activeCampaignId,
        locationStatuses,
        locationNotes,
        revealedRumors: revealedRumorsByCampaign,
        npcAssignments,
        party,
        combatants,
        sessionNotes: sessionNotesByCampaign,
        diceHistory: diceHistory.slice(0, 40),
        customResidents,
        greyhawkDate,
        darkMode,
        storyGame,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    customCampaigns,
    activeCampaignId,
    locationStatuses,
    locationNotes,
    revealedRumorsByCampaign,
    npcAssignments,
    party,
    combatants,
    sessionNotesByCampaign,
    diceHistory,
    customResidents,
    greyhawkDate,
    darkMode,
    storyGame,
  ]);

  const activeRumors = revealedRumorsByCampaign[activeCampaign.id] || [];
  const activeSessionNotes = sessionNotesByCampaign[activeCampaign.id] || [];

  const handleUpdateLocationStatus = (locationId: string, status: LocationStatus) => {
    setLocationStatuses((prev) => ({ ...prev, [locationId]: status }));
  };

  const handleUpdateLocationNote = (locationId: string, note: string) => {
    setLocationNotes((prev) => ({ ...prev, [locationId]: note }));
  };

  const handleToggleRumor = (rumorId: number) => {
    setRevealedRumorsByCampaign((prev) => {
      const current = prev[activeCampaign.id] || [];
      const next = current.includes(rumorId) ? current.filter((id) => id !== rumorId) : [...current, rumorId];
      return { ...prev, [activeCampaign.id]: next };
    });
  };

  const handleAddSessionNote = (title: string, content: string) => {
    setSessionNotesByCampaign((prev) => {
      const current = prev[activeCampaign.id] || [];
      const entry: SessionNote = {
        id: `note-${Date.now()}`,
        title,
        sessionNumber: current.length + 1,
        date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
        content,
      };
      return { ...prev, [activeCampaign.id]: [entry, ...current] };
    });
  };

  const handleDeleteSessionNote = (id: string) => {
    setSessionNotesByCampaign((prev) => ({
      ...prev,
      [activeCampaign.id]: (prev[activeCampaign.id] || []).filter((n) => n.id !== id),
    }));
  };

  const handleAddCreaturesToCombat = (creatures: CreatureStatBlock[], sourceLabel: string) => {
    const monsterInit = rollRange(1, 6);
    const additions: Combatant[] = [];
    creatures.forEach((group) => {
      const spawnCount = Math.min(group.count, 12);
      for (let i = 0; i < spawnCount; i++) {
        additions.push({
          id: `mob-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: spawnCount > 1 ? `${group.name} #${i + 1}` : group.name,
          type: 'monster',
          initiative: monsterInit,
          ac: group.ac,
          hp: group.hp,
          maxHp: group.hp,
          damage: group.damage,
          morale: group.morale,
          condition: '',
          sourceLocation: sourceLabel,
        });
      }
    });
    setCombatants((prev) => [...prev, ...additions]);
  };

  const handleRecruitNpc = (npc: PreGenNpc) => {
    const baseHp =
      npc.charClass === 'Fighter' || npc.charClass === 'Dwarf'
        ? 8
        : npc.charClass === 'Cleric' || npc.charClass === 'Elf' || npc.charClass === 'Halfling'
        ? 6
        : 4;
    const member: PartyMember = {
      id: `npc-${npc.id}-${Date.now()}`,
      name: npcAssignments[npc.id] || `${npc.charClass} c#${npc.id}`,
      charClass: npc.charClass,
      level: 1,
      ac: npc.charClass === 'Fighter' || npc.charClass === 'Dwarf' ? 5 : 7,
      hp: baseHp,
      maxHp: baseHp,
      xp: 0,
      role: 'Retainer',
      marchingRank: 'Middle',
      notes: `STR ${npc.str} INT ${npc.int} WIS ${npc.wis} DEX ${npc.dex} CON ${npc.con} CHA ${npc.cha} · ${npc.personality}`,
    };
    setParty((prev) => [...prev, member]);
  };

  const handleAdvanceDate = (days: number) => {
    setGreyhawkDate((prev) => {
      let day = prev.dayOfMonth + days;
      let monthIndex = prev.monthIndex;
      let year = prev.year;
      while (day > GREYHAWK_MONTHS[monthIndex].days) {
        day -= GREYHAWK_MONTHS[monthIndex].days;
        monthIndex += 1;
        if (monthIndex >= GREYHAWK_MONTHS.length) {
          monthIndex = 0;
          year += 1;
        }
      }
      return { dayOfMonth: day, monthIndex, year };
    });
  };

  const handleNavigate = (tab: string, mapId?: string) => {
    if (mapId) setAtlasFocusMapId(mapId);
    setActiveTab(tab as NavTab);
    setMobileMenuOpen(false);
  };

  const handleCreateCampaign = (camp: Campaign) => {
    setCustomCampaigns((prev) => [...prev, camp]);
    setActiveCampaignId(camp.id);
    setActiveTab('overview');
  };

  const activeNavLabel = NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Overview';

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Wordmark */}
      <div className="px-5 h-14 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
          Borderlands Atlas
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Campaign Switcher */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Campaign</span>
          <button
            type="button"
            onClick={() => setNewCampaignOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
        </div>
        <select
          aria-label="Select active campaign"
          value={activeCampaign.id}
          onChange={(e) => {
            setActiveCampaignId(e.target.value);
            setActiveTab('overview');
          }}
          className="w-full px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
        >
          {allCampaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
          {activeCampaign.code} · {activeCampaign.levelRange}
        </p>
      </div>

      {/* Primary Workspace Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Campaign sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 font-medium'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'story' && storyGame.phase !== 'TITLE' && (
                <span className="font-mono text-xs tabular-nums text-blue-700 dark:text-blue-400">
                  Day {storyGame.daysElapsed + 1}
                </span>
              )}
              {item.id === 'combat' && combatants.length > 0 && (
                <span className="font-mono text-xs tabular-nums text-blue-700 dark:text-blue-400">
                  {combatants.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quiet Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
        <p className="truncate">{activeCampaign.publisherNote}</p>
        <p>Changes saved locally in browser</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-slate-950/50 backdrop-blur-[1px]">
          <aside className="w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl">{SidebarContent}</aside>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Workspace Header */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline truncate">
                {activeCampaign.title}
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-50 truncate">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setDiceOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Dices className="w-4 h-4" />
              Dice Roller
            </button>
          </div>
        </header>

        {/* Active Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {activeTab === 'story' && (
            <StoryGameView
              game={storyGame}
              greyhawkDate={greyhawkDate}
              onUpdateGame={setStoryGame}
              onAdvanceDate={handleAdvanceDate}
              onOpenAtlasMap={(mapId) => handleNavigate('atlas', mapId)}
            />
          )}

          {activeTab === 'overview' && (
            <OverviewView
              campaign={activeCampaign}
              locationStatuses={locationStatuses}
              revealedRumors={activeRumors}
              sessionNotes={activeSessionNotes}
              onAddSessionNote={handleAddSessionNote}
              onDeleteSessionNote={handleDeleteSessionNote}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'atlas' && (
            <AtlasView
              key={`${activeCampaign.id}-${atlasFocusMapId || 'default'}`}
              campaign={activeCampaign}
              initialMapId={atlasFocusMapId}
              locationStatuses={locationStatuses}
              locationNotes={locationNotes}
              onUpdateStatus={handleUpdateLocationStatus}
              onUpdateLocationNote={handleUpdateLocationNote}
              onAddCreaturesToCombat={handleAddCreaturesToCombat}
            />
          )}

          {activeTab === 'locations' && (
            <LocationsView
              campaign={activeCampaign}
              locationStatuses={locationStatuses}
              locationNotes={locationNotes}
              onUpdateStatus={handleUpdateLocationStatus}
              onUpdateLocationNote={handleUpdateLocationNote}
              onAddCreaturesToCombat={handleAddCreaturesToCombat}
              onJumpToMap={(mapId) => handleNavigate('atlas', mapId)}
            />
          )}

          {activeTab === 'keep-roster' && (
            <KeepPopulationView
              customResidents={customResidents}
              greyhawkDate={greyhawkDate}
              onAdvanceDate={handleAdvanceDate}
              onAddCustomResident={(resident) => setCustomResidents((prev) => [resident, ...prev])}
              onDeleteCustomResident={(id) => setCustomResidents((prev) => prev.filter((r) => r.id !== id))}
              onAddCreaturesToCombat={handleAddCreaturesToCombat}
              onRecruitPartyMember={(member) => setParty((prev) => [...prev, member])}
              onJumpToKeepMap={() => handleNavigate('atlas', 'map-keep')}
            />
          )}

          {activeTab === 'rumors' && (
            <RumorsNpcsView
              campaign={activeCampaign}
              revealedRumors={activeRumors}
              npcAssignments={npcAssignments}
              onToggleRumor={handleToggleRumor}
              onAssignNpc={(id, role) => setNpcAssignments((prev) => ({ ...prev, [id]: role }))}
              onRecruitNpc={handleRecruitNpc}
            />
          )}

          {activeTab === 'combat' && (
            <CombatTablesView
              combatants={combatants}
              party={party}
              onUpdateCombatants={setCombatants}
              onAddCreaturesToCombat={handleAddCreaturesToCombat}
            />
          )}

          {activeTab === 'party' && <PartyRulesView party={party} onUpdateParty={setParty} />}

          {activeTab === 'pdf' && <PdfViewerView campaign={activeCampaign} />}
        </main>
      </div>

      {/* Persistent Slide-Over Dice Roller */}
      <DiceDrawer
        open={diceOpen}
        onClose={() => setDiceOpen(false)}
        history={diceHistory}
        onRoll={(roll) => setDiceHistory((prev) => [roll, ...prev.slice(0, 39)])}
        onClearHistory={() => setDiceHistory([])}
      />

      {/* Add Custom Campaign Modal */}
      <NewCampaignModal
        open={newCampaignOpen}
        onClose={() => setNewCampaignOpen(false)}
        onCreate={handleCreateCampaign}
      />
    </div>
  );
}
