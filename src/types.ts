export type LocationRegion = 'keep' | 'wilderness' | 'caves';
export type LocationStatus = 'unexplored' | 'explored' | 'cleared';

export interface CreatureStatBlock {
  name: string;
  count: number;
  ac: number;
  hdOrLevel: string;
  hp: number;
  hpNote?: string;
  attacks: string;
  damage: string;
  movement?: string;
  save?: string;
  morale: number;
  xpEach?: number;
  notes?: string;
}

export interface SubRoom {
  id: string;
  code: string;
  name: string;
  summary: string;
  creatures?: CreatureStatBlock[];
  treasure?: string;
  trapsOrSecrets?: string;
  dmNotes?: string;
}

export interface LocationArea {
  id: string;
  code: string;
  name: string;
  region: LocationRegion;
  zoneLabel: string;
  dangerLevel: 'Safe' | 'Caution' | 'Low' | 'Moderate' | 'High' | 'Deadly';
  readAloud?: string;
  description: string;
  creatures?: CreatureStatBlock[];
  treasure?: string;
  trapsOrSecrets?: string;
  dmNotes?: string;
  subRooms?: SubRoom[];
  mapId?: string;
  pin?: { x: number; y: number };
}

export interface CampaignMap {
  id: string;
  name: string;
  region: LocationRegion | 'floorplan';
  scale: string;
  imageUrl: string;
  description: string;
}

export interface Rumor {
  id: number;
  text: string;
  isTrue: boolean;
  dmNote: string;
}

export interface PreGenNpc {
  id: number;
  category: 'Human' | 'Demi-Human';
  charClass: string;
  str: number;
  int: number;
  wis: number;
  dex: number;
  con: number;
  cha: number;
  personality: string;
  assignedTo?: string;
}

export interface PartyMember {
  id: string;
  name: string;
  charClass: string;
  level: number;
  ac: number;
  hp: number;
  maxHp: number;
  xp: number;
  role: 'PC' | 'Retainer';
  marchingRank: 'Front' | 'Middle' | 'Rear';
  notes: string;
}

export interface Combatant {
  id: string;
  name: string;
  type: 'party' | 'monster' | 'npc';
  initiative: number;
  ac: number;
  hp: number;
  maxHp: number;
  damage: string;
  morale?: number;
  condition: string;
  sourceLocation?: string;
}

export interface DiceRoll {
  id: string;
  formula: string;
  rolls: number[];
  modifier: number;
  total: number;
  label?: string;
  timestamp: string;
}

export interface SessionNote {
  id: string;
  title: string;
  sessionNumber: number;
  date: string;
  content: string;
}

export interface Campaign {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  author: string;
  system: string;
  levelRange: string;
  partySize: string;
  publisherNote: string;
  pdfUrl?: string;
  heroArtUrl?: string;
  backgroundReadAloud: string;
  startReadAloud: string;
  cavesReadAloud?: string;
  dmOverviewNotes: string[];
  maps: CampaignMap[];
  locations: LocationArea[];
  rumors: Rumor[];
  isBuiltIn?: boolean;
}

export interface KeepResident {
  id: string;
  name: string;
  title: string;
  areaCode: string;
  areaId: string;
  areaName: string;
  zone: 'Outer Bailey' | 'South Wall Apartments' | 'Inner Bailey' | 'Keep Fortress';
  preGenKey?: string;
  charClass: string;
  alignment: 'Lawful' | 'Neutral' | 'Chaotic';
  ac: number;
  hp: number;
  damage: string;
  morale: number;
  deity: string;
  origin: string;
  personality: string;
  equipmentOrSpells: string;
  dmSecretOrHook: string;
  isCustom?: boolean;
}

export interface GreyhawkDate {
  dayOfMonth: number;
  monthIndex: number;
  year: number;
}

export type StoryPhase = 'TITLE' | 'PREP' | 'PLAYING' | 'COMBAT' | 'VICTORY' | 'DEFEAT';

export interface StoryCharacter {
  id: string;
  name: string;
  charClass: 'Fighter' | 'Cleric' | 'Magic-User' | 'Thief' | 'Dwarf' | 'Elf' | 'Halfling';
  level: number;
  str: number;
  int: number;
  wis: number;
  dex: number;
  con: number;
  cha: number;
  ac: number;
  hp: number;
  maxHp: number;
  xp: number;
  weapon: string;
  weaponDmg: string;
  armor: string;
  role: 'PC' | 'Retainer';
  marchingRank: 'Front' | 'Middle' | 'Rear';
  isCaller?: boolean;
  isMapper?: boolean;
  spellsRemaining: string[];
  startingRumorId?: number;
  rumorShared?: boolean;
  preGenSourceId?: number;
  alive: boolean;
  isTraitor?: boolean;
}

export interface StorySupplies {
  torches: number;
  oilFlasks: number;
  rations: number;
  hasTenFootPole: boolean;
  hasRope50: boolean;
  ironSpikes: number;
  healingPotions: number;
  magicItems: string[];
  lootItems: { id: string; name: string; valueGp: number; isFur?: boolean; isGem?: boolean }[];
}

export interface StoryLogEntry {
  id: string;
  turn: number;
  location: string;
  kind: 'narration' | 'dialogue' | 'choice' | 'roll' | 'combat' | 'reward' | 'warning';
  speaker?: string;
  text: string;
}

export interface ActiveEnemy {
  id: string;
  name: string;
  ac: number;
  hd: number;
  hp: number;
  maxHp: number;
  damage: string;
  morale: number;
  xpEach: number;
  isUndead?: 'skeleton' | 'zombie';
  moraleCheckedFirst?: boolean;
  moraleCheckedHalf?: boolean;
  asleep?: boolean;
  turned?: boolean;
  fled?: boolean;
}

export interface ActiveCombatState {
  encounterId: string;
  title: string;
  description: string;
  enemies: ActiveEnemy[];
  initialEnemyCount: number;
  round: number;
  victoryNodeId: string;
  retreatNodeId: string;
  canParley?: boolean;
  parleyText?: string;
  bribeCostGp?: number;
  bribeSuccessNodeId?: string;
  rewardGp?: number;
  rewardItems?: { name: string; valueGp: number; isFur?: boolean; isGem?: boolean }[];
  rewardMagicItems?: string[];
  flagOnVictory?: string;
  koboldOilFlee?: boolean;
  malakorBetrayalEligible?: boolean;
  combatLog: string[];
}

export interface MappedRoomEntry {
  id: string;
  code: string;
  name: string;
  region: 'keep' | 'wilderness' | 'caves';
  compassNote: string;
  cleared?: boolean;
}

export interface StoryGameState {
  phase: StoryPhase;
  prepStep: 1 | 2 | 3 | 4;
  currentNodeId: string;
  party: StoryCharacter[];
  gold: number;
  bankedGold: number;
  unbankedTreasureXp: number;
  unbankedMonsterXp: number;
  supplies: StorySupplies;
  turnsElapsed: number;
  daysElapsed: number;
  keepReputation: number; // -2 hostile, -1 watched, 0 neutral, 1 welcome, 2 trusted, 3 hero
  guildStanding: 'Unregistered' | 'Chartered' | 'Honorary';
  flags: Record<string, boolean>;
  discoveredRumorIds: number[];
  mappedRooms: MappedRoomEntry[];
  journal: StoryLogEntry[];
  activeCombat: ActiveCombatState | null;
  soundMuted: boolean;
}


