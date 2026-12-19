import { ActiveCombatState, StoryCharacter, StoryGameState } from '../types';
import { B2_PREGEN_NPCS } from './b2Reference';
import { rollRange } from '../utils/dice';

export interface StoryChoice {
  id: string;
  label: string;
  hint?: string;
  nextNodeId?: string;
  action?:
    | 'gate_courteous'
    | 'gate_bold'
    | 'gate_evasive'
    | 'gate_rude'
    | 'guild_pay_dues'
    | 'guild_accept_contract'
    | 'guild_inspect_office'
    | 'guild_rest_dorm'
    | 'guild_claim_reward'
    | 'tavern_buy_mead'
    | 'tavern_buy_beer'
    | 'tavern_hire_merc'
    | 'tavern_meet_vip'
    | 'chapel_pray'
    | 'chapel_ask_malakor'
    | 'malakor_recruit'
    | 'malakor_refuse'
    | 'provisioner_buy_kit'
    | 'provisioner_buy_pole'
    | 'provisioner_buy_oil'
    | 'provisioner_buy_rations'
    | 'trader_sell_loot'
    | 'trader_upgrade_armor'
    | 'jeweler_appraise'
    | 'inn_rest_common'
    | 'inn_rest_private'
    | 'inn_claim_dagger'
    | 'castellan_feast'
    | 'castellan_request_aid'
    | 'camp_with_watch'
    | 'camp_no_watch'
    | 'kobold_enter_probe'
    | 'kobold_enter_rush'
    | 'kobold_chieftain_fight'
    | 'orc_b_inspect_skulls'
    | 'orc_b_charge'
    | 'orc_c_check_strings'
    | 'orc_c_walk_in'
    | 'goblin_bree_yark_ambush'
    | 'ogre_bribe'
    | 'ogre_fight'
    | 'hobgoblin_inspect_door'
    | 'hobgoblin_force_door'
    | 'hobgoblin_rescue_prisoners'
    | 'hobgoblin_free_all_cautious'
    | 'hobgoblin_free_everyone_blindly'
    | 'hobgoblin_chief_fight'
    | 'wild_lizard_approach'
    | 'wild_spiders_approach'
    | 'wild_hermit_trust'
    | 'wild_hermit_wary'
    | 'shrine_stealth_enter'
    | 'shrine_chapel_relics'
    | 'shrine_medusa_look'
    | 'shrine_medusa_mirror'
    | 'shrine_priest_fight'
    | 'session_tally_xp';
  requireFlag?: string;
  hideIfFlag?: string;
  requireGold?: number;
  requireReputation?: number;
  turnsCost?: number;
}

export interface StoryNode {
  id: string;
  code: string;
  title: string;
  chapter: string;
  region: 'keep' | 'wilderness' | 'caves';
  mapId: 'map-keep' | 'map-guild' | 'map-wilderness' | 'map-caves';
  mapPin?: { x: number; y: number };
  compassNote: string;
  speaker?: string;
  readAloud?: string;
  body: string;
  dmRuleNote?: string;
  choices: StoryChoice[];
}

export const B2_PREP_BACKGROUND_FULL = `The Realm of mankind is narrow and constricted. Always the forces of Chaos press upon its borders, seeking to enslave its populace, rape its riches, and steal its treasures. If it were not for a stout few, many in the Realm would indeed fall prey to the evil which surrounds them. Yet, there are always certain exceptional and brave members of humanity, as well as similar individuals among its allies — dwarves, elves, and halflings — who rise above the common level and join battle to stave off the darkness which would otherwise overwhelm the land.

You are indeed members of that exceptional class, adventurers who have journeyed to the KEEP ON THE BORDERLANDS in search of fame and fortune. Of course you are inexperienced, but you have your skills and a heart that cries out for adventure. Ahead, up the winding road, atop a sheer-walled mount of stone, looms the great KEEP. Here, at one of civilization's strongholds between good lands and bad, you will base yourselves and equip for forays against the wicked monsters who lurk in the wilds. Somewhere nearby, amidst the dark forests and tangled fens, are the Caves of Chaos where fell creatures lie in wait.`;

export const B2_START_VERBATIM = `You have travelled for many days, leaving the Realm and entering into the wilder area of the Borderlands. Farms and towns have become less frequent and travellers few. The road has climbed higher as you enter the forested and mountainous country.

You now move up a narrow, rocky track. A sheer wall of natural stone is on your left, the path falling away to a steep cliff on the right. There is a small widening ahead, where the main gate to the KEEP is. The blue-clad men-at-arms who guard the entrance shout at you to give your names and state your business. All along the wall you see curious faces peering down at you — eager to welcome new champions of Law, but ready with crossbow and pole arm to give another sort of welcome to enemies.`;

export const B2_CAVES_START_VERBATIM = `The forest you have been passing through has been getting more dense, tangled, and gloomier than before. The thick, twisted tree trunks, unnaturally misshapen limbs, writhing roots, clutching and grasping thorns and briars all seem to warn and ward you off, but you have forced and hacked your way through regardless.

Now the strange growth has suddenly ended — you have stepped out of the thicket into a ravine-like area. The walls rise rather steeply to either side to a height of about 100' or so — dark, streaked rock mingled with earth. The opening you stand in is about 200' wide, running 440' west. Here and there, at varying heights on all sides of the ravine, you can see the black mouths of cave-like openings in the rock walls. A vulture perches hungrily on a dead tree as croaking ravens rise from rubble littered with gleaming ivory bones and skulls. You have discovered the Caves of Chaos.`;

export const CLASS_DEFAULTS: Record<
  StoryCharacter['charClass'],
  { hitDie: number; ac: number; weapon: string; weaponDmg: string; armor: string; spells: string[]; xpForL2: number }
> = {
  Fighter: { hitDie: 8, ac: 4, weapon: 'Sword', weaponDmg: '1d8', armor: 'Chain Mail & Shield', spells: [], xpForL2: 2000 },
  Cleric: { hitDie: 6, ac: 4, weapon: 'Mace', weaponDmg: '1d6', armor: 'Chain Mail & Shield', spells: ['Cure Light Wounds'], xpForL2: 1500 },
  'Magic-User': { hitDie: 4, ac: 9, weapon: 'Dagger', weaponDmg: '1d4', armor: 'Robes', spells: ['Sleep'], xpForL2: 2500 },
  Thief: { hitDie: 4, ac: 7, weapon: 'Short Sword', weaponDmg: '1d6', armor: 'Leather Armor', spells: [], xpForL2: 1200 },
  Dwarf: { hitDie: 8, ac: 4, weapon: 'Battle Axe', weaponDmg: '1d8', armor: 'Chain Mail & Shield', spells: [], xpForL2: 2200 },
  Elf: { hitDie: 6, ac: 5, weapon: 'Longbow / Sword', weaponDmg: '1d6', armor: 'Chain Mail', spells: ['Sleep'], xpForL2: 4000 },
  Halfling: { hitDie: 6, ac: 6, weapon: 'Sling / Short Sword', weaponDmg: '1d6', armor: 'Leather & Shield', spells: [], xpForL2: 2000 },
};

const FANTASY_NAMES_BY_CLASS: Record<StoryCharacter['charClass'], string[]> = {
  Fighter: ['Aldric of Longspear', 'Seren Redblade', 'Bram Ironhand', 'Rowan Vance'],
  Cleric: ['Sister Maren', 'Brother Cedric', 'Acolyte Tamsin', 'Father Lucian'],
  'Magic-User': ['Vesper of Dyvers', 'Orin Starweaver', 'Lyra Ashmantle', 'Kaelen Quill'],
  Thief: ['Talia Swiftfoot', 'Fenn Cobble', 'Sera Shadowstep', 'Corin Lockpick'],
  Dwarf: ['Thorek Stonehelm', 'Bardin Coppervein', 'Helga Ironbraid'],
  Elf: ['Aelar of Celene', 'Sylvara Leafbow', 'Thalorin Mistwalker'],
  Halfling: ['Pippin Goodbarrel', 'Rosie Bramblefoot', 'Milo Greenhill'],
};

export function roll3d6(): number {
  return rollRange(1, 6) + rollRange(1, 6) + rollRange(1, 6);
}

export function createRolledCharacter(
  charClass: StoryCharacter['charClass'],
  customName?: string,
  index = 0
): StoryCharacter {
  const cfg = CLASS_DEFAULTS[charClass];
  const str = roll3d6();
  const int = roll3d6();
  const wis = roll3d6();
  const dex = roll3d6();
  const con = roll3d6();
  const cha = roll3d6();
  const conMod = con >= 16 ? 2 : con >= 13 ? 1 : con <= 5 ? -2 : con <= 8 ? -1 : 0;
  const dexAcMod = dex >= 16 ? -2 : dex >= 13 ? -1 : dex <= 5 ? 2 : dex <= 8 ? 1 : 0;
  const maxHp = Math.max(2, rollRange(Math.ceil(cfg.hitDie / 2), cfg.hitDie) + conMod);
  const namePool = FANTASY_NAMES_BY_CLASS[charClass];
  const name = customName?.trim() || namePool[index % namePool.length];
  return {
    id: `pc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    charClass,
    level: 1,
    str,
    int,
    wis,
    dex,
    con,
    cha,
    ac: Math.max(2, cfg.ac + dexAcMod),
    hp: maxHp,
    maxHp,
    xp: 0,
    weapon: cfg.weapon,
    weaponDmg: cfg.weaponDmg,
    armor: cfg.armor,
    role: 'PC',
    marchingRank: charClass === 'Fighter' || charClass === 'Dwarf' || charClass === 'Cleric' ? 'Front' : charClass === 'Magic-User' ? 'Rear' : 'Middle',
    spellsRemaining: [...cfg.spells],
    alive: true,
  };
}

export function createCharacterFromPreGen(npcId: number, customName?: string): StoryCharacter {
  const npc = B2_PREGEN_NPCS.find((n) => n.id === npcId) || B2_PREGEN_NPCS[0];
  const cls = npc.charClass as StoryCharacter['charClass'];
  const cfg = CLASS_DEFAULTS[cls] || CLASS_DEFAULTS.Fighter;
  const conMod = npc.con >= 16 ? 2 : npc.con >= 13 ? 1 : npc.con <= 8 ? -1 : 0;
  const dexAcMod = npc.dex >= 16 ? -2 : npc.dex >= 13 ? -1 : npc.dex <= 8 ? 1 : 0;
  const maxHp = Math.max(3, cfg.hitDie - 1 + conMod);
  const pool = FANTASY_NAMES_BY_CLASS[cls] || FANTASY_NAMES_BY_CLASS.Fighter;
  return {
    id: `pc-pregen-${npc.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: customName?.trim() || `${pool[npc.id % pool.length]} (c#${npc.id})`,
    charClass: cls,
    level: 1,
    str: npc.str,
    int: npc.int,
    wis: npc.wis,
    dex: npc.dex,
    con: npc.con,
    cha: npc.cha,
    ac: Math.max(2, cfg.ac + dexAcMod),
    hp: maxHp,
    maxHp,
    xp: 0,
    weapon: cfg.weapon,
    weaponDmg: cfg.weaponDmg,
    armor: cfg.armor,
    role: 'PC',
    marchingRank: cls === 'Fighter' || cls === 'Dwarf' || cls === 'Cleric' ? 'Front' : cls === 'Magic-User' ? 'Rear' : 'Middle',
    spellsRemaining: [...cfg.spells],
    preGenSourceId: npc.id,
    alive: true,
  };
}

export function createDefaultStarterBand(): StoryCharacter[] {
  const c1 = createCharacterFromPreGen(3, 'Aldric of Longspear');
  c1.marchingRank = 'Front';
  c1.isCaller = true;

  const c2 = createCharacterFromPreGen(13, 'Sister Maren');
  c2.marchingRank = 'Front';

  const c3 = createCharacterFromPreGen(9, 'Talia Swiftfoot');
  c3.marchingRank = 'Middle';
  c3.isMapper = true;

  const c4 = createCharacterFromPreGen(14, 'Vesper of Dyvers');
  c4.marchingRank = 'Rear';

  const c5 = createCharacterFromPreGen(19, 'Thorek Stonehelm');
  c5.marchingRank = 'Middle';

  const c6 = createCharacterFromPreGen(15, 'Aelar of Celene');
  c6.marchingRank = 'Rear';

  return [c1, c2, c3, c4, c5, c6];
}

export function createInitialStoryState(): StoryGameState {
  return {
    phase: 'TITLE',
    prepStep: 1,
    currentNodeId: 'start_gate',
    party: createDefaultStarterBand(),
    gold: 65,
    bankedGold: 0,
    unbankedTreasureXp: 0,
    unbankedMonsterXp: 0,
    supplies: {
      torches: 6,
      oilFlasks: 4,
      rations: 12,
      hasTenFootPole: true,
      hasRope50: true,
      ironSpikes: 12,
      healingPotions: 1,
      magicItems: [],
      lootItems: [],
    },
    turnsElapsed: 0,
    daysElapsed: 1,
    keepReputation: 0,
    guildStanding: 'Unregistered',
    flags: {},
    discoveredRumorIds: [],
    mappedRooms: [
      {
        id: 'keep-1',
        code: '1',
        name: 'Main Gate',
        region: 'keep',
        compassNote: 'Eastern cliff approach (START:)',
      },
    ],
    journal: [],
    activeCombat: null,
    soundMuted: false,
  };
}

export function createCombatEncounter(
  encounterKey:
    | 'kobold_ambush'
    | 'kobold_guards'
    | 'kobold_chief'
    | 'orc_b_guards'
    | 'orc_c_net'
    | 'goblin_patrol'
    | 'ogre_lair'
    | 'hobgoblin_torture'
    | 'hobgoblin_chief'
    | 'wild_lizardmen'
    | 'wild_spiders'
    | 'wild_hermit'
    | 'shrine_skeletons'
    | 'shrine_priest'
    | 'shrine_medusa'
): ActiveCombatState {
  const mkEnemies = (
    count: number,
    base: Omit<ActiveCombatState['enemies'][number], 'id'>
  ): ActiveCombatState['enemies'] =>
    Array.from({ length: count }, (_, idx) => ({
      ...base,
      id: `enemy-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      name: count > 1 ? `${base.name} #${idx + 1}` : base.name,
    }));

  switch (encounterKey) {
    case 'kobold_ambush': {
      const enemies = mkEnemies(5, {
        name: 'Kobold Ambusher',
        ac: 7,
        hd: 0.5,
        hp: 3,
        maxHp: 3,
        damage: '1d4',
        morale: 6,
        xpEach: 5,
      });
      return {
        encounterId: 'kobold_ambush',
        title: 'Kobold Ambush at Cave Mouth A',
        description: 'Yipping dog-faced kobolds drop from the crooked pines above Cave A with short spears!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_a_corridor',
        retreatNodeId: 'caves_ravine',
        rewardGp: 18,
        koboldOilFlee: true,
        malakorBetrayalEligible: true,
        combatLog: ['Kobolds leap from the trees above the lowest northern cave mouth!'],
      };
    }
    case 'kobold_guards': {
      const enemies = [
        ...mkEnemies(4, {
          name: 'Kobold Guard',
          ac: 7,
          hd: 0.5,
          hp: 3,
          maxHp: 3,
          damage: '1d4',
          morale: 6,
          xpEach: 5,
        }),
        ...mkEnemies(3, {
          name: 'Giant Rat',
          ac: 7,
          hd: 0.5,
          hp: 2,
          maxHp: 2,
          damage: '1d3',
          morale: 8,
          xpEach: 5,
        }),
      ];
      return {
        encounterId: 'kobold_guards',
        title: 'Kobold Guard Post & Giant Rats (Rooms 1–2)',
        description: 'Kobold sentries hurl spears while chittering giant rats swarm out of the refuse pit!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_a_sanctum_approach',
        retreatNodeId: 'caves_ravine',
        rewardGp: 24,
        rewardItems: [{ name: 'Silver Rat-King Gem Chain', valueGp: 400, isGem: true }],
        koboldOilFlee: true,
        flagOnVictory: 'cleared_kobold_guards',
        malakorBetrayalEligible: true,
        combatLog: ['Kobold guards shout an alarm as giant rats surge from the garbage cavern!'],
      };
    }
    case 'kobold_chief': {
      const enemies = [
        {
          id: 'kobold-chieftain',
          name: 'Kobold Chieftain (Battle Axe)',
          ac: 5,
          hd: 2,
          hp: 8,
          maxHp: 8,
          damage: '2d4',
          morale: 8,
          xpEach: 20,
        },
        ...mkEnemies(3, {
          name: 'Large Kobold Bodyguard',
          ac: 5,
          hd: 1,
          hp: 5,
          maxHp: 5,
          damage: '1d6',
          morale: 6,
          xpEach: 10,
        }),
      ];
      return {
        encounterId: 'kobold_chief',
        title: 'Kobold Chieftain Hall (Rooms 4–5)',
        description: 'A massive chain-mailed Kobold Chieftain swings a battle axe beneath a gleaming golden gem-chain!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_a_victory',
        retreatNodeId: 'caves_ravine',
        rewardGp: 96,
        rewardItems: [
          { name: 'Chieftain\'s Golden Gem-Chain', valueGp: 1200, isGem: true },
          { name: 'Bolt of Kobold-Hoarded Silk', valueGp: 150, isFur: true },
        ],
        koboldOilFlee: true,
        flagOnVictory: 'cleared_cave_a',
        malakorBetrayalEligible: true,
        combatLog: ['The Kobold Chieftain snarls behind three chain-mailed bodyguards!'],
      };
    }
    case 'orc_b_guards': {
      const enemies = [
        {
          id: 'orc-b-leader',
          name: 'Orc War-Leader (Shield +1)',
          ac: 3,
          hd: 4,
          hp: 15,
          maxHp: 15,
          damage: '1d6+2',
          morale: 9,
          xpEach: 75,
        },
        ...mkEnemies(4, {
          name: 'Orc Spearman',
          ac: 7,
          hd: 1,
          hp: 5,
          maxHp: 5,
          damage: '1d6',
          morale: 8,
          xpEach: 10,
        }),
      ];
      return {
        encounterId: 'orc_b_guards',
        title: 'Orc Tribe B — Banquet Hall & Leader (Rooms 7–12)',
        description: 'Snarling orcs rush out from the skull-niched passage behind their huge mace-wielding chief!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_b_victory',
        retreatNodeId: 'caves_ravine',
        canParley: true,
        parleyText: 'Invoke the Orc-Goblin feud to convince them to let you pass and strike Area D instead',
        rewardGp: 215,
        rewardItems: [{ name: 'Orc Leader Gemmed Ring', valueGp: 700, isGem: true }],
        rewardMagicItems: ['Shield +1', 'Scroll of Fireball (6d6)'],
        flagOnVictory: 'cleared_cave_b',
        malakorBetrayalEligible: true,
        combatLog: ['The orc watcher ducks behind a severed goblin head and summons the warband!'],
      };
    }
    case 'orc_c_net': {
      const enemies = [
        {
          id: 'orc-c-leader',
          name: 'Plate-Armored Orc Chief',
          ac: 2,
          hd: 3,
          hp: 16,
          maxHp: 16,
          damage: '1d6+1',
          morale: 10,
          xpEach: 50,
        },
        ...mkEnemies(4, {
          name: 'Orc Crossbowman / Swordsman',
          ac: 6,
          hd: 1,
          hp: 4,
          maxHp: 4,
          damage: '1d6',
          morale: 8,
          xpEach: 10,
        }),
      ];
      return {
        encounterId: 'orc_c_net',
        title: 'Rival Orc Tribe C (Rooms 14–16)',
        description: 'Rival orcs storm into the passage behind a plate-clad chieftain carrying a gleaming hand axe!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_c_victory',
        retreatNodeId: 'caves_ravine',
        rewardGp: 270,
        rewardItems: [{ name: 'Silver-and-Gold Orc Belt & Pommel Gem', valueGp: 260, isGem: true }],
        rewardMagicItems: ['Hand Axe +1', 'Rope of Climbing'],
        flagOnVictory: 'cleared_cave_c',
        malakorBetrayalEligible: true,
        combatLog: ['Orcs from the rival tribe surge forward to defend their hall!'],
      };
    }
    case 'goblin_patrol': {
      const enemies = [
        {
          id: 'goblin-chief',
          name: 'Goblin Chieftain',
          ac: 4,
          hd: 3,
          hp: 11,
          maxHp: 11,
          damage: '1d6+1',
          morale: 9,
          xpEach: 35,
        },
        ...mkEnemies(5, {
          name: 'Goblin Guard',
          ac: 6,
          hd: 1,
          hp: 3,
          maxHp: 3,
          damage: '1d6',
          morale: 7,
          xpEach: 5,
        }),
      ];
      return {
        encounterId: 'goblin_patrol',
        title: 'Goblin Lair — "BREE-YARK!" (Rooms 17–20)',
        description: 'Goblins shriek "BREE-YARK!" (not surrender—it is their battle alarm!) and swarm the worked stone passage!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_d_victory',
        retreatNodeId: 'caves_ravine',
        rewardGp: 95,
        rewardItems: [{ name: 'Goblin Silver-and-Gold Tapestry', valueGp: 900, isFur: true }],
        flagOnVictory: 'cleared_cave_d',
        malakorBetrayalEligible: true,
        combatLog: ['Goblins howl "BREE-YARK!" and rush forward with short spears!'],
      };
    }
    case 'ogre_lair': {
      const enemies = [
        {
          id: 'mercenary-ogre',
          name: 'Giant Mercenary Ogre (Bearskin Hide)',
          ac: 4,
          hd: 4.5,
          hp: 25,
          maxHp: 25,
          damage: '1d10+2',
          morale: 10,
          xpEach: 125,
        },
      ];
      return {
        encounterId: 'ogre_lair',
        title: 'The Mercenary Ogre\'s Cave (Area E · Room 22)',
        description: 'A sour stench fills the cavern as a massive 9-foot Ogre rises from a pile of bearskins and hefts a tree-trunk club!',
        enemies,
        initialEnemyCount: 1,
        round: 1,
        victoryNodeId: 'cave_e_victory',
        retreatNodeId: 'caves_ravine',
        canParley: true,
        bribeCostGp: 25,
        bribeSuccessNodeId: 'cave_e_bribed',
        parleyText: 'Toss 25 gp onto the cave floor so the greedy Ogre lets you pass (90% chance)',
        rewardGp: 380,
        rewardItems: [{ name: 'Keg of Fine Brandy (from Ogre\'s Sack)', valueGp: 80 }],
        rewardMagicItems: ['6 Magic Arrows +1', 'Potion of Invisibility', 'Cleric Scroll (Cure Light Wounds, Hold Person)'],
        flagOnVictory: 'cleared_cave_e',
        malakorBetrayalEligible: true,
        combatLog: ['The Mercenary Ogre bellows and swings his great club!'],
      };
    }
    case 'hobgoblin_torture': {
      const enemies = [
        {
          id: 'hob-whip',
          name: 'Hobgoblin Jailer (Whip & Sword)',
          ac: 5,
          hd: 2.5,
          hp: 10,
          maxHp: 10,
          damage: '1d8',
          morale: 9,
          xpEach: 25,
        },
        {
          id: 'hob-brute',
          name: 'Hobgoblin Torturer',
          ac: 5,
          hd: 2.5,
          hp: 8,
          maxHp: 8,
          damage: '1d8',
          morale: 9,
          xpEach: 25,
        },
        ...mkEnemies(2, {
          name: 'Hobgoblin Guard',
          ac: 6,
          hd: 1.5,
          hp: 6,
          maxHp: 6,
          damage: '1d8',
          morale: 8,
          xpEach: 15,
        }),
      ];
      return {
        encounterId: 'hobgoblin_torture',
        title: 'Hobgoblin Torture Chamber (Area F · Room 24)',
        description: 'Two towering chain-mailed hobgoblins guard six chained prisoners beside a glowing fire pit—among them the plump Missing Guild Merchant and his wife!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_f_prisoners',
        retreatNodeId: 'caves_ravine',
        rewardGp: 45,
        rewardItems: [{ name: 'Hobgoblin Silver Armlet', valueGp: 135, isGem: true }],
        flagOnVictory: 'cleared_hobgoblin_torture',
        malakorBetrayalEligible: true,
        combatLog: ['The larger hobgoblin snaps his 15-foot whip across the firelit chamber!'],
      };
    }
    case 'hobgoblin_chief': {
      const enemies = [
        {
          id: 'hob-chief',
          name: 'Hobgoblin Chieftain (Plate & Shield)',
          ac: 2,
          hd: 5,
          hp: 22,
          maxHp: 22,
          damage: '1d8+2',
          morale: 10,
          xpEach: 175,
        },
        ...mkEnemies(3, {
          name: 'Hobgoblin Female Warrior',
          ac: 6,
          hd: 1.5,
          hp: 6,
          maxHp: 6,
          damage: '1d8',
          morale: 10,
          xpEach: 15,
        }),
      ];
      return {
        encounterId: 'hobgoblin_chief',
        title: 'Hobgoblin Chieftain\'s Quarters (Area F · Room 30)',
        description: 'A monstrous plate-armored Hobgoblin Warlord rises from his cluttered throne with three fierce bodyguards!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_f_chief_victory',
        retreatNodeId: 'caves_ravine',
        rewardGp: 460,
        rewardItems: [{ name: 'Chieftain\'s Silver & Gem-Studded Belt', valueGp: 600, isGem: true }],
        rewardMagicItems: ['Wand of Paralyzation (7 charges)'],
        flagOnVictory: 'cleared_cave_f',
        malakorBetrayalEligible: true,
        combatLog: ['The Hobgoblin Chief draws a massive broadsword and roars for blood!'],
      };
    }
    case 'wild_lizardmen': {
      const enemies = mkEnemies(4, {
        name: 'Fen Lizard Man',
        ac: 5,
        hd: 2.5,
        hp: 9,
        maxHp: 9,
        damage: '1d6+1',
        morale: 12,
        xpEach: 25,
      });
      return {
        encounterId: 'wild_lizardmen',
        title: 'Mound of the Lizard Men (Wilderness W1)',
        description: 'Scaly nocturnal lizard men burst from muddy marsh burrows as your boots touch their mound!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'wild_lizard_victory',
        retreatNodeId: 'wilderness_road',
        rewardGp: 110,
        rewardItems: [{ name: 'Lizard-Chief\'s Jeweled Necklace', valueGp: 1100, isGem: true }],
        flagOnVictory: 'cleared_w1',
        combatLog: ['Hissing Lizard Men surge from the fen mound swinging crude stone clubs!'],
      };
    }
    case 'wild_spiders': {
      const enemies = mkEnemies(2, {
        name: 'Giant Black Widow Spider',
        ac: 6,
        hd: 3,
        hp: 11,
        maxHp: 11,
        damage: '2d6',
        morale: 8,
        xpEach: 50,
      });
      return {
        encounterId: 'wild_spiders',
        title: 'Black Widow Spiders\' Lair (Wilderness W2)',
        description: 'Two horse-sized black widow spiders drop from sticky tamarack webs above an elven skeleton!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'wild_spiders_victory',
        retreatNodeId: 'wilderness_road',
        rewardGp: 0,
        rewardMagicItems: ['Elven Shield +1 (cleaned & oiled)'],
        flagOnVictory: 'cleared_w2',
        combatLog: ['Venomous Black Widows descend swiftly along glistening web strands!'],
      };
    }
    case 'wild_hermit': {
      const enemies = [
        {
          id: 'mad-hermit',
          name: 'The Mad Hermit (T3 · Ring +1)',
          ac: 4,
          hd: 3,
          hp: 15,
          maxHp: 15,
          damage: '1d6+2',
          morale: 10,
          xpEach: 50,
        },
        {
          id: 'mountain-lion',
          name: 'Pet Mountain Lion',
          ac: 6,
          hd: 3.5,
          hp: 15,
          maxHp: 15,
          damage: '1d6+2',
          morale: 8,
          xpEach: 50,
        },
      ];
      return {
        encounterId: 'wild_hermit',
        title: 'The Mad Hermit & Mountain Lion (Wilderness W4)',
        description: 'The wild-eyed hermit lunges with a gleaming dagger as his massive mountain lion leaps from the hollow oak limb!',
        enemies,
        initialEnemyCount: 2,
        round: 1,
        victoryNodeId: 'wild_hermit_victory',
        retreatNodeId: 'wilderness_road',
        rewardGp: 48,
        rewardMagicItems: ['Ring of Protection +1', 'Dagger +1', 'Potion of Invisibility'],
        flagOnVictory: 'cleared_w4',
        combatLog: ['The Mad Hermit cackles as his ferocious mountain lion springs downward!'],
      };
    }
    case 'shrine_skeletons': {
      const enemies = mkEnemies(6, {
        name: 'Shrine Skeleton Guard (Amulet)',
        ac: 7,
        hd: 1,
        hp: 4,
        maxHp: 4,
        damage: '1d6',
        morale: 12,
        xpEach: 10,
        isUndead: 'skeleton',
      });
      return {
        encounterId: 'shrine_skeletons',
        title: 'Hall of Skeletons (Area K · Room 52)',
        description: 'Twelve rusted-mail skeletons spring to unholy life the instant you approach the gem-studded dais!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_k_sanctum',
        retreatNodeId: 'caves_ravine',
        rewardGp: 0,
        rewardItems: [{ name: 'Four Throne Garnets (500 gp each)', valueGp: 2000, isGem: true }],
        flagOnVictory: 'cleared_shrine_skeletons',
        combatLog: ['Skeletal warriors clash rusty scimitars! Clerics may attempt to Turn Undead!'],
      };
    }
    case 'shrine_medusa': {
      const enemies = [
        {
          id: 'shrine-medusa',
          name: 'Captive Medusa (Serpent-Haired)',
          ac: 8,
          hd: 4,
          hp: 20,
          maxHp: 20,
          damage: '1d6+2',
          morale: 8,
          xpEach: 175,
        },
      ];
      return {
        encounterId: 'shrine_medusa',
        title: 'Prison Cell 64 — The "Fair Maiden" Trap!',
        description: 'The chained figure turns around the corner—revealing writhing venomous asps instead of hair! A Medusa!',
        enemies,
        initialEnemyCount: 1,
        round: 1,
        victoryNodeId: 'cave_k_medusa_victory',
        retreatNodeId: 'cave_k_sanctum',
        rewardGp: 0,
        rewardMagicItems: ['Potion of Stone to Flesh (6 doses)'],
        flagOnVictory: 'cleared_medusa',
        combatLog: ['Avert your eyes or fight by mirror reflection—the Medusa hisses in fury!'],
      };
    }
    case 'shrine_priest': {
      const enemies = [
        {
          id: 'evil-high-priest',
          name: 'Evil High Priest of Chaos (Snake Staff)',
          ac: 0,
          hd: 3,
          hp: 14,
          maxHp: 14,
          damage: '1d6+1',
          morale: 10,
          xpEach: 65,
        },
        ...mkEnemies(3, {
          name: 'Red-Black Zombie Guard',
          ac: 5,
          hd: 2,
          hp: 8,
          maxHp: 8,
          damage: '1d8',
          morale: 12,
          xpEach: 20,
          isUndead: 'zombie',
        }),
      ];
      return {
        encounterId: 'shrine_priest',
        title: 'Temple of Evil Chaos — The Dark Priest (Rooms 58–59)',
        description: 'Black candles flare crimson as the Evil High Priest raises his coiling Snake Staff flanked by battle-axe zombies!',
        enemies,
        initialEnemyCount: enemies.length,
        round: 1,
        victoryNodeId: 'cave_k_victory',
        retreatNodeId: 'caves_ravine',
        rewardGp: 755,
        rewardItems: [
          { name: 'Black-Gem Gold Ring & Golden Flagon', valueGp: 1900, isGem: true },
          { name: 'Temple Ivory Throne Gems', valueGp: 1500, isGem: true },
        ],
        rewardMagicItems: ['Snake Staff (+1)', 'Plate Mail +1', 'Shield +1', 'Scroll (Detect Magic, Hold Person, Silence 15\')'],
        flagOnVictory: 'cleared_cave_k',
        combatLog: ['The Great Iron Bell tolls! The High Priest of Chaos commands his zombies to attack!'],
      };
    }
  }
}

export const STORY_NODES: Record<string, StoryNode> = {
  // === PROLOGUE: VERBATIM "START:" FROM MODULE B2 ===
  start_gate: {
    id: 'start_gate',
    code: 'START: · Areas 1 & 3',
    title: 'START: Before the Main Gate of the Keep',
    chapter: 'Prologue — Arrival at the Borderlands',
    region: 'keep',
    mapId: 'map-keep',
    mapPin: { x: 73.2, y: 45.4 },
    compassNote: 'Approach from the West · Narrow rocky cliff track leading to Main Gate (Area 1)',
    speaker: 'Halvar Stonebrook & Willem of Longspear (Main Gate Guards)',
    readAloud: B2_START_VERBATIM,
    body: 'The granite drawbridge lowers with a heavy rattle of iron chains, and the iron portcullis grinds upward. Halvar Stonebrook steps forward in Yeomanry blue-and-gold plate with his pole arm angled across the 10-foot tunnel beneath the murder holes. Behind him in the Entry Yard (Area 3), grouchy Corporal Torin Grimsby and Scribe Orin Quill stand ready with quill and ledger. Your Party Caller must answer cleanly and state why your band seeks entrance—and Guild Master Corvus Blackwood has requested all newly arrived bands report to the Guild House (Area 16) to register their charter.',
    dmRuleNote:
      'B2 START: Rule — Whatever your Caller says is noted by the Keep garrison. Courteous replies win allies; evasive or rude answers trigger Corporal Torin\'s cross-examination and breed suspicion inside the safe base.',
    choices: [
      {
        id: 'gate_courteous',
        label: 'Speak courteously: state every name, class, and pledge to stand for Law against Chaos',
        hint: 'Wins Watch respect (+1 Reputation) · Escorted directly to Area 16: Guild House',
        action: 'gate_courteous',
        nextNodeId: 'guild_house_hub',
      },
      {
        id: 'gate_bold',
        label: 'Speak boldly as eager sellswords seeking glory and monster bounties in the Caves',
        hint: 'Corporal Torin respects brave fighters (+1 Reputation) · Proceed to Area 16: Guild House',
        action: 'gate_bold',
        nextNodeId: 'guild_house_hub',
      },
      {
        id: 'gate_evasive',
        label: 'Give vague answers and keep your cloaks pulled low over your gear',
        hint: 'Triggers Corporal Torin\'s cross-examination (-1 Reputation) · Watched closely at Area 16',
        action: 'gate_evasive',
        nextNodeId: 'guild_house_hub',
      },
      {
        id: 'gate_rude',
        label: 'Snap rudely at the sentries and demand they open the gates at once',
        hint: 'Angers the Watch (-2 Reputation) · Garrison warns Guild Master Corvus Blackwood',
        action: 'gate_rude',
        nextNodeId: 'guild_house_hub',
      },
    ],
  },

  // === CHAPTER 1 STARTING HUB: AREA 16 GUILD HOUSE ===
  guild_house_hub: {
    id: 'guild_house_hub',
    code: '16 · Guild House',
    title: 'Area 16: The Guild House (Greyhawk Merchant Union)',
    chapter: 'Chapter 1 — The Guild House',
    region: 'keep',
    mapId: 'map-guild',
    compassNote: 'Outer Bailey Center-East · L-shaped 2-story stone hall (Scale: 1 sq = 2 ft)',
    speaker: 'Guild Master Corvus Blackwood',
    readAloud:
      'Passing through the Entry Yard past the stables, a lackey guides your party to the sturdy L-shaped stone hall of the Guild House (Area 16). Inside the cool ground-floor office, two fanatical Guild men-at-arms stand motionless beside the oak railing while clerks Simeon and Jareth scratch figures into ledgers beside a locked iron dues chest. Behind the west window desk sits Guild Master Corvus Blackwood, turning a heavy gold signet ring on his finger.',
    body: 'Corvus Blackwood regards your band coolly—drinking is strictly frowned upon here, and his favor shapes how every fortress officer treats you. "Travelers and adventurers operating out of this Keep normally pay Guild transit dues," he says, gesturing toward his ledger. "However, one of our Free City merchants—and his wife—vanished with a trade wagon near the Caves of Chaos. Bring him back alive, and the Guild pays 100 gold orbs, grants Honorary Guild Status, and waives all dues for a full year."',
    dmRuleNote:
      'B2 Area 16 & Floor Plan Rules — Observe the 1st & 2nd floor map: Master\'s west desk has a secret drop-chute lever under it; the fireplace conceals a secret escape door to the Master\'s bedroom; guests may dine and rest upstairs.',
    choices: [
      {
        id: 'guild_accept_contract',
        label: 'Accept Corvus Blackwood\'s Charter: pledge to rescue the Missing Guild Merchant',
        hint: 'Waives transit dues · Grants Chartered Guild status & unlocks Guild Guest Dormitory rest',
        action: 'guild_accept_contract',
        hideIfFlag: 'accepted_guild_contract',
      },
      {
        id: 'guild_claim_reward',
        label: 'Present the rescued Guild Merchant to Corvus Blackwood and claim your Guild reward!',
        hint: '+100 gp · Honorary Guild Status · +2 Keep Reputation (unlocks Castellan\'s Feast!)',
        action: 'guild_claim_reward',
        requireFlag: 'rescued_merchant',
        hideIfFlag: 'claimed_guild_reward',
      },
      {
        id: 'guild_pay_dues',
        label: 'Pay standard Guild artisan/transit fee (2d6 gp) in coin up front',
        hint: 'Earns Blackwood\'s immediate respect (+1 Reputation)',
        action: 'guild_pay_dues',
        hideIfFlag: 'accepted_guild_contract',
        requireGold: 12,
      },
      {
        id: 'guild_inspect_office',
        label: 'Study the Guild House floor plan: quietly inspect the office railing, fireplace & dues chest',
        hint: 'Uses Thief/Elf observation — careful not to commit a crime (guards arrive in 1–2 turns!)',
        action: 'guild_inspect_office',
        hideIfFlag: 'inspected_guild_office',
      },
      {
        id: 'guild_rest_dorm',
        label: 'Rest 24 hours in the Guild House upper dormitory (free for Guild guests)',
        hint: 'Heals 1–3 hp per character, restores daily spells, advances Greyhawk calendar 1 day',
        action: 'guild_rest_dorm',
        requireFlag: 'accepted_guild_contract',
      },
      {
        id: 'go_outer_bailey',
        label: 'Step outside into the Outer Bailey courtyard to visit the Tavern, Chapel & Shops',
        hint: 'Explore Areas 7a, 7b, 9, 10, 14, 15, 17, or head toward the Inner Gate (18)',
        nextNodeId: 'keep_bailey',
      },
      {
        id: 'depart_wilderness',
        label: 'Marshal your Order of March and ride out the Main Gate into the Borderlands',
        hint: 'Travel toward the Caves of Chaos or wilderness sites (W1–W4)',
        nextNodeId: 'wilderness_road',
      },
    ],
  },

  // === OUTER BAILEY HUB ===
  keep_bailey: {
    id: 'keep_bailey',
    code: '13 · Outer Bailey',
    title: 'Fountain Square & Outer Bailey',
    chapter: 'Chapter 1 — Inside the Keep',
    region: 'keep',
    mapId: 'map-keep',
    mapPin: { x: 30.3, y: 49.9 },
    compassNote: 'Keep Outer Bailey · Gushing stone fountain flanked by Tavern (15), Inn (14), Shops (8–10), Guild (16) & Chapel (17)',
    body: 'Water splashes briskly in Fountain Square (Area 13) beneath the watchful eyes of blue-tabarded patrolmen walking the granite battlements. Smoke curls from Durin Copperbeard\'s smithy (Area 8), warm laughter drifts out of The Boar & Flagon Tavern (Area 15), and the stained-glass window of the Chapel of St. Cuthbert (Area 17) catches the Borderlands sun. Where does your Caller lead the band?',
    choices: [
      {
        id: 'visit_tavern',
        label: 'Enter The Boar & Flagon Tavern (Area 15) — rumors & mercenary hirelings',
        hint: 'Talk to Oz Barrelbelly (c#1), buy Honey Mead (1 gp), or recruit men-at-arms',
        nextNodeId: 'keep_tavern',
      },
      {
        id: 'visit_chapel',
        label: 'Visit the Chapel of St. Cuthbert (Area 17) — Curate Father Anselm',
        hint: 'Seek counsel, blessings, or ask about the visiting priest in 7b',
        nextNodeId: 'keep_chapel',
      },
      {
        id: 'visit_malakor',
        label: 'Knock at Private Apartment 7b — Father Malakor "the Pious"',
        hint: 'Jovial visiting missionary welcoming adventurers with Keoish wine',
        nextNodeId: 'keep_malakor',
      },
      {
        id: 'visit_shops',
        label: 'Visit Provisioner (9), Trader (10) & Jewel Merchant (7a)',
        hint: 'Buy oil, torches, 10\' poles, rations, armor upgrades, or sell loot & gems',
        nextNodeId: 'keep_market',
      },
      {
        id: 'visit_inn',
        label: 'Stop at The Wayfarer\'s Rest — Travelers Inn (Area 14)',
        hint: 'Rest (1 sp common / 1 gp private) or collect the Merchant Wife\'s Dagger +1',
        nextNodeId: 'keep_inn',
      },
      {
        id: 'visit_inner_gate',
        label: 'Approach the Inner Gatehouse (Area 18) — Castellan\'s Audience',
        hint: 'Requires heroic deed (rescue Merchant, clear a Cave, or 1,000 gp contribution)',
        nextNodeId: 'keep_castellan',
      },
      {
        id: 'return_guild',
        label: 'Return to the Guild House (Area 16)',
        nextNodeId: 'guild_house_hub',
      },
      {
        id: 'leave_keep_road',
        label: 'Exit the Main Gate into the Borderlands Wilderness',
        hint: 'Check your Order of March & supplies before setting out!',
        nextNodeId: 'wilderness_road',
      },
    ],
  },

  // === AREA 15: TAVERN ===
  keep_tavern: {
    id: 'keep_tavern',
    code: '15 · The Tavern',
    title: 'The Boar & Flagon Tavern (Area 15)',
    chapter: 'Chapter 1 — Inside the Keep',
    region: 'keep',
    mapId: 'map-keep',
    mapPin: { x: 30.5, y: 44.3 },
    compassNote: 'West Outer Bailey · North of Fountain Square',
    speaker: 'Oswald "Oz" Barrelbelly (c#1)',
    body: 'Roast fowl and woodsmoke perfume the crowded common room. Cheerful Oswald "Oz" Barrelbelly polishes pewter tankards behind the oak bar while off-duty guards, caravan drovers, and rough-edged mercenaries trade stories. Everyone knows Oz despises Small Beer (1 sp) and adores Honey Mead (1 gp)—and buying a mercenary a drink first is mandatory before discussing wages (1 sp/day geared + board, or 1 gp/day ungeared).',
    dmRuleNote:
      'B2 Area 15 Rules — 1 drink to Oz\'s health yields 1 rumor (Honey Mead yields a TRUE rumor!). 50% chance mercenaries seek work; 10% chance VIPs or a 2nd/3rd-level Wanderer are drinking here.',
    choices: [
      {
        id: 'buy_mead',
        label: 'Buy Oz a flagon of Keoish Honey Mead (1 gp) and drink to his health',
        hint: 'Guarantees a TRUE rumor from the B2 Rumor Table!',
        action: 'tavern_buy_mead',
        requireGold: 1,
      },
      {
        id: 'buy_beer',
        label: 'Order cheap Small Beer (1 sp) and fish for gossip',
        hint: 'Oz dislikes Small Beer — 50/50 chance of a false rumor',
        action: 'tavern_buy_beer',
      },
      {
        id: 'hire_merc',
        label: 'Buy drinks and hire a Mercenary Man-at-Arms (15 gp signing + gear/board)',
        hint: 'Recruits an F1 retainer (AC 6, hp 5, sword & shield) — retainers earn 1/2 XP',
        action: 'tavern_hire_merc',
        requireGold: 15,
      },
      {
        id: 'meet_vip',
        label: 'Scan the taproom for Keep VIPs or a Wandering Adventurer (10% rolls)',
        hint: 'May spot Corporal Torin, Captain Brennan in disguise, or a recruitable Wanderer',
        action: 'tavern_meet_vip',
      },
      {
        id: 'back_bailey_from_tavern',
        label: 'Return to Fountain Square (Outer Bailey)',
        nextNodeId: 'keep_bailey',
      },
    ],
  },

  // === AREA 17: CHAPEL ===
  keep_chapel: {
    id: 'keep_chapel',
    code: '17 · Chapel',
    title: 'Chapel of St. Cuthbert of the Cudgel (Area 17)',
    chapter: 'Chapter 1 — Inside the Keep',
    region: 'keep',
    mapId: 'map-keep',
    mapPin: { x: 55.4, y: 37.3 },
    compassNote: 'North Outer Bailey · Directly opposite the Guild House',
    speaker: 'Curate Father Anselm (Cleric 5)',
    body: 'Sunlight pours through the 20-foot eastern stained-glass window onto bare wooden pews and the heavy offering pedestal in the southeast corner. Curate Father Anselm stands by the altar leaning on his carved cudgel-staff, while young acolytes Jonas, Caleb, and Linnea tend candles. Anselm is the second most influential person in the Keep.',
    choices: [
      {
        id: 'chapel_pray',
        label: 'Drop 5 gp in the offering box and ask Father Anselm for guidance and healing',
        hint: 'Heals wounded party members (+3 hp each) & earns +1 Keep Reputation',
        action: 'chapel_pray',
        requireGold: 5,
      },
      {
        id: 'chapel_ask_malakor',
        label: 'Ask Father Anselm privately what he thinks of visiting priest Father Malakor (7b)',
        hint: '50% chance Anselm reveals his distrust if your Keep Reputation is positive!',
        action: 'chapel_ask_malakor',
      },
      {
        id: 'back_bailey_from_chapel',
        label: 'Step back out to the Outer Bailey',
        nextNodeId: 'keep_bailey',
      },
    ],
  },

  // === AREA 7B: EVIL PRIEST ===
  keep_malakor: {
    id: 'keep_malakor',
    code: '7b · Private Apt.',
    title: 'Private Apartment 7b — Father Malakor "the Pious"',
    chapter: 'Chapter 1 — Inside the Keep',
    region: 'keep',
    mapId: 'map-keep',
    mapPin: { x: 46.3, y: 44.3 },
    compassNote: 'Western half of the large central Private Apartments',
    speaker: 'Father Malakor "the Pious" (Cleric 3)',
    body: 'A crackling hearth warms richly furnished chambers. A robust, jovial priest wearing a gleaming gold bloodstone chain greets you with cups of Keoish wine, while two grim, chain-mailed acolytes stand silently in the shadows ("under strict vows of silence," Malakor explains smoothly). When you mention the Caves of Chaos, his eyes light up: "Foul beasts! Let me march beside you with my mace and prayers—no share of gold needed!"',
    dmRuleNote:
      'Keep your eyes open: Rumor #11 warns "Beware of treachery from within the party." Widow Greta noticed strange dried red stains on the silent acolytes\' robes...',
    choices: [
      {
        id: 'malakor_recruit',
        label: 'Accept Father Malakor\'s offer — let him join your party for the Caves',
        hint: 'Adds a powerful AC -1, 18 hp Cleric 3 to your roster... or is he what he seems?',
        action: 'malakor_recruit',
        hideIfFlag: 'malakor_recruited',
      },
      {
        id: 'malakor_refuse',
        label: 'Politely decline his wine and company, and leave Apartment 7b',
        hint: 'Trust your instincts and depart safely',
        action: 'malakor_refuse',
        nextNodeId: 'keep_bailey',
      },
      {
        id: 'back_bailey_from_malakor',
        label: 'Return to Fountain Square',
        nextNodeId: 'keep_bailey',
      },
    ],
  },

  // === AREAS 7A, 9, 10: MARKET & SHOPS ===
  keep_market: {
    id: 'keep_market',
    code: '9–10 · Market Row',
    title: 'Provisioner, Trader & Jewel Merchant (Areas 9, 10 & 7a)',
    chapter: 'Chapter 1 — Outfitting the Expedition',
    region: 'keep',
    mapId: 'map-keep',
    mapPin: { x: 49.2, y: 51.3 },
    compassNote: 'South-Central Outer Bailey · Garrett Goodbarrel (9), Master Korwin Vance (10), Master Darion (7a)',
    speaker: 'Garrett Goodbarrel (c#17) & Master Korwin Vance (c#7)',
    body: 'Halfling Provisioner Garrett Goodbarrel leans over barrels of iron spikes, 10-foot wooden poles, oil flasks, and rations: "Start at the lowest northern cave mouth first, friends—and poke every dark hallway with a ten-foot pole!" Next door, smooth-talking Trader Korwin Vance buys normal dungeon loot at 50%—except fine furs, which he secretly covets at 100% value if pressed. Across the lane in 7a, Master Darion of Dyvers appraises dungeon gems (60–90% value).',
    choices: [
      {
        id: 'buy_oil',
        label: 'Buy 4 Flasks of Oil (8 gp)',
        hint: 'Flaming oil causes Kobolds to flee and deals heavy splash damage in combat!',
        action: 'provisioner_buy_oil',
        requireGold: 8,
      },
      {
        id: 'buy_rations',
        label: 'Buy 6 Torches & 12 Days of Rations (10 gp)',
        hint: 'Essential for dungeon lighting and wilderness camping',
        action: 'provisioner_buy_rations',
        requireGold: 10,
      },
      {
        id: 'buy_pole',
        label: 'Buy 10-Foot Wooden Pole, 50\' Rope & 12 Iron Spikes (3 gp)',
        hint: 'Prevents falling into concealed dungeon pit traps!',
        action: 'provisioner_buy_pole',
        requireGold: 3,
      },
      {
        id: 'upgrade_armor',
        label: 'Buy Plate Mail Upgrade for Front-Rank Fighter (60 gp)',
        hint: 'Improves best front-rank fighter\'s Armor Class by 2 (down to AC 2!)',
        action: 'trader_upgrade_armor',
        requireGold: 60,
      },
      {
        id: 'sell_loot',
        label: 'Sell all recovered Treasures & Press Korwin for Full Value on Furs / Darion on Gems',
        hint: 'Converts dungeon items into GP and banks 1 XP per 1 gp of recovered treasure!',
        action: 'trader_sell_loot',
      },
      {
        id: 'session_tally',
        label: 'Divide Treasure & Award Earned Experience Points (End of Expedition Tally)',
        hint: 'Per B2 Rules: 1 XP per 1 gp non-magical treasure + Monster XP (Retainers 1/2 XP) & Level Up!',
        action: 'session_tally_xp',
      },
      {
        id: 'back_bailey_from_market',
        label: 'Return to Fountain Square',
        nextNodeId: 'keep_bailey',
      },
    ],
  },

  // === AREA 14: TRAVELERS INN ===
  keep_inn: {
    id: 'keep_inn',
    code: '14 · Travelers Inn',
    title: 'The Wayfarer\'s Rest — Travelers Inn (Area 14)',
    chapter: 'Chapter 1 — Inside the Keep',
    region: 'keep',
    mapId: 'map-keep',
    mapPin: { x: 36.9, y: 46.8 },
    compassNote: 'West-Central Outer Bailey · Between Tavern and Apartments',
    speaker: 'Martha & Hob Kettleby',
    body: 'Warm lantern light spills across clean timber floors. Martha and Hob Kettleby offer a 12-bed common room (1 sp/night) or five private lockable rooms (1 gp/night). Per Basic D&D rules, 24 hours of full rest heals 1–3 hit points per character and restores prepared Cleric and Magic-User spells.',
    choices: [
      {
        id: 'inn_claim_dagger',
        label: 'Visit the rescued Merchant\'s Wife in her private room to receive her Dagger +1!',
        hint: 'Personal reward promised in Hobgoblin Room 24',
        action: 'inn_claim_dagger',
        requireFlag: 'rescued_merchant_wife',
        hideIfFlag: 'claimed_wife_dagger',
      },
      {
        id: 'inn_rest_private',
        label: 'Rent private rooms for 24 hours of full rest (2 gp)',
        hint: 'Heals 2–3 hp per living character & restores all spells',
        action: 'inn_rest_private',
        requireGold: 2,
      },
      {
        id: 'inn_rest_common',
        label: 'Sleep in the common room for 24 hours (1 gp for the band)',
        hint: 'Heals 1–3 hp per living character & restores all spells',
        action: 'inn_rest_common',
        requireGold: 1,
      },
      {
        id: 'back_bailey_from_inn',
        label: 'Step out into Fountain Square',
        nextNodeId: 'keep_bailey',
      },
    ],
  },

  // === AREAS 18 & 27: INNER GATE & CASTELLAN ===
  keep_castellan: {
    id: 'keep_castellan',
    code: '18 / 27 · Fortress',
    title: 'Inner Gatehouse & Castellan\'s Great Hall',
    chapter: 'Chapter 4 — Honors of the Keep',
    region: 'keep',
    mapId: 'map-keep',
    mapPin: { x: 45.2, y: 14.1 },
    compassNote: 'Inner Bailey & Keep Fortress · Sir Brennan Kerr (18) & Lord-Commander Kaelen Valorian (27)',
    speaker: 'Lord-Commander Kaelen Valorian (Castellan · F6)',
    body: 'Spiked iron-bound gates guard the Inner Bailey. Sir Brennan Kerr inspects visitors closely—only adventurers who have performed a heroic deed for the Keep (such as rescuing the Guild Merchant, breaking a monster lair, or contributing 1,000 gp) are admitted to feast with Castellan Lord-Commander Kaelen Valorian and Elven Advisor Lord Elandril.',
    dmRuleNote:
      'B2 Section IV Rules — Heroes invited to feast may be blessed by Father Anselm, granted up to 100 gp per mission, given Inner Bailey passes, and reinforced by Keep troops for major Cave threats!',
    choices: [
      {
        id: 'castellan_feast',
        label: 'Attend the Castellan\'s Feast and report your victories against Chaos!',
        hint: 'Requires rescuing the Guild Merchant or clearing a Cave Complex · Earns 100 gp + Blessing + Inner Pass',
        action: 'castellan_feast',
        hideIfFlag: 'attended_castellan_feast',
      },
      {
        id: 'castellan_aid',
        label: 'Request Keep Reinforcement against the Shrine of Evil Chaos (Area K)',
        hint: 'Castellan assigns Sergeant Magnus & 2 elite Keep archers to march with you!',
        action: 'castellan_request_aid',
        requireFlag: 'attended_castellan_feast',
        hideIfFlag: 'castellan_troops_joined',
      },
      {
        id: 'back_bailey_from_castellan',
        label: 'Return to the Outer Bailey',
        nextNodeId: 'keep_bailey',
      },
    ],
  },

  // === CHAPTER 2: WILDERNESS ROAD & CAMPING ===
  wilderness_road: {
    id: 'wilderness_road',
    code: 'Wilderness · Road',
    title: 'The Borderlands Road Beyond the Keep',
    chapter: 'Chapter 2 — Adventures Outside the Keep',
    region: 'wilderness',
    mapId: 'map-wilderness',
    mapPin: { x: 35.0, y: 40.0 },
    compassNote: 'Scale: 1 sq = 100 yds · Road 3 sq/hr · Forest 2 sq/hr · Fens 1 sq/hr',
    body: 'The granite fortress recedes behind you as the road branches east into the untamed Little Hills. To the south lie the misty marshes of the Southern Fens; to the north rise dark tangled woods; and northeast along the overgrown track lies the grim ravine whispered to hold the Caves of Chaos. Your Party Mapper marks compass bearings while the Front Rank keeps weapons drawn.',
    dmRuleNote:
      'B2 Wilderness Rules — Camping within 6 squares of an encounter site carries a 1-in-6 to 6-in-6 chance of attack. Posting a watch shift prevents automatic surprise!',
    choices: [
      {
        id: 'ride_to_caves',
        label: 'Follow the northeast road straight to the Caves of Chaos Ravine',
        hint: 'Opens Chapter 3 with the verbatim Caves of Chaos START: passage',
        nextNodeId: 'caves_ravine',
        turnsCost: 6,
      },
      {
        id: 'explore_w1',
        label: 'South into the Fens: Investigate the Mound of the Lizard Men (W1)',
        hint: 'Tied to Rumor #16 · Nocturnal tribe guarding a 1,100 gp necklace & potions',
        action: 'wild_lizard_approach',
        hideIfFlag: 'cleared_w1',
      },
      {
        id: 'explore_w2',
        label: 'Southeast Tamarack Stand: Search for the Missing Elf (W2)',
        hint: 'Tied to Rumor #17 · Giant Black Widows & Elven skeleton with Shield +1',
        action: 'wild_spiders_approach',
        hideIfFlag: 'cleared_w2',
      },
      {
        id: 'explore_w4',
        label: 'Northern Forest: Track the Mad Hermit of the North Lands (W4)',
        hint: 'Tied to Rumor #18 · Hollow oak hideout & mountain lion',
        nextNodeId: 'wild_hermit_scene',
        hideIfFlag: 'cleared_w4',
      },
      {
        id: 'camp_watch',
        label: 'Make camp for the night with rotating guard shifts (uses 1 ration/person)',
        hint: 'Safe Basic D&D overnight camp — prevents automatic monster surprise',
        action: 'camp_with_watch',
      },
      {
        id: 'return_to_keep_guild',
        label: 'Return west to the Keep & Guild House (Area 16)',
        hint: 'Safe base for resting, selling treasure, and tallying XP',
        nextNodeId: 'guild_house_hub',
      },
    ],
  },

  wild_hermit_scene: {
    id: 'wild_hermit_scene',
    code: 'W4 · North Forest',
    title: 'The Hollow Oak of the Mad Hermit (Wilderness W4)',
    chapter: 'Chapter 2 — Northern Forest',
    region: 'wilderness',
    mapId: 'map-wilderness',
    mapPin: { x: 19.7, y: 19.8 },
    compassNote: 'Northern Forest · Ancient hollow oak concealed behind thick brambles',
    speaker: 'Ragged Solitary Hermit',
    body: 'A wild-bearded man in tattered leather steps from behind a thick bush before a colossal hollow oak, raising open hands. "Peace, travelers! I am a humble seeker of goodness in nature—come sit by my oak and share a sip of spring water!" High overhead on a thick mossy limb, your rear rank hears a low feline rumble and spots amber eyes gleaming through the leaves...',
    choices: [
      {
        id: 'hermit_wary',
        label: 'Draw steel and warn the front rank — watch the tree limb above!',
        hint: 'Prevents the Mad Hermit\'s +6 backstab ambush and initiates fair combat',
        action: 'wild_hermit_wary',
      },
      {
        id: 'hermit_trust',
        label: 'Lower weapons and walk beneath the oak to hear his wisdom',
        hint: 'Risky! Rumor #18 warned of the Mad Hermit...',
        action: 'wild_hermit_trust',
      },
      {
        id: 'hermit_leave',
        label: 'Back away quietly and return to the Borderlands Road',
        nextNodeId: 'wilderness_road',
      },
    ],
  },

  wild_lizard_victory: {
    id: 'wild_lizard_victory',
    code: 'W1 · Cleared',
    title: 'Mound of the Lizard Men — Lair Secured',
    chapter: 'Chapter 2 — Southern Fens',
    region: 'wilderness',
    mapId: 'map-wilderness',
    mapPin: { x: 56.5, y: 56.2 },
    compassNote: 'Southern Fens · Muddy mound cleared',
    body: 'With the fierce marsh males defeated, you thrust a lit torch ahead into the muddy burrow, uncovering a gold ingot, silver coins, and a Potion of Healing hidden beneath the nest (carefully setting aside a foul-smelling vial of poison).',
    choices: [
      { id: 'w1_back_road', label: 'Return to the Borderlands Road', nextNodeId: 'wilderness_road' },
    ],
  },

  wild_spiders_victory: {
    id: 'wild_spiders_victory',
    code: 'W2 · Cleared',
    title: 'Tamarack Stand — The Lost Elf\'s Shield',
    chapter: 'Chapter 2 — Southern Fens',
    region: 'wilderness',
    mapId: 'map-wilderness',
    mapPin: { x: 62.1, y: 69.8 },
    compassNote: 'Southeast Tamarack Stand · Webs burned away',
    body: 'Beneath a damp pile of dead leaves lies the bleached skeleton of the missing Celene elf from Rumor #17. Everything he bore has rotted except a filthy, tarnished metal shield—wiping and oiling it reveals gleaming elven scrollwork: a Shield +1!',
    choices: [
      { id: 'w2_back_road', label: 'Return to the Borderlands Road', nextNodeId: 'wilderness_road' },
    ],
  },

  wild_hermit_victory: {
    id: 'wild_hermit_victory',
    code: 'W4 · Cleared',
    title: 'Hollow Oak — The Hermit\'s Buried Chest',
    chapter: 'Chapter 2 — Northern Forest',
    region: 'wilderness',
    mapId: 'map-wilderness',
    mapPin: { x: 19.7, y: 19.8 },
    compassNote: 'Northern Forest · Hollow oak cleared',
    body: 'Searching under the mound of leaves inside the hollow oak, you unearth a buried iron-bound chest containing silver, gold, a Potion of Invisibility, and a finely balanced Dagger +1—along with the hermit\'s Ring of Protection +1.',
    choices: [
      { id: 'w4_back_road', label: 'Return to the Borderlands Road', nextNodeId: 'wilderness_road' },
    ],
  },

  // === CHAPTER 3: CAVES OF CHAOS ===
  caves_ravine: {
    id: 'caves_ravine',
    code: 'Caves · Ravine',
    title: 'START: The Ravine of the Caves of Chaos',
    chapter: 'Chapter 3 — The Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 52.0, y: 46.0 },
    compassNote: '200\' wide × 440\' long canyon running West · Cave mouths A–K along 100\' cliffs',
    readAloud: B2_CAVES_START_VERBATIM,
    body: 'Eleven dark cave mouths gape from the canyon walls at rising elevations. Along the lower northern floor lies Cave A (recommended for 1st-level parties); above it sit the twin Orc lairs (B & C). Across the southern ravine slope yawn the Goblin tunnels (D), the stinking Ogre cavern (E), and the skull-lined Hobgoblin entrance (F) where the Missing Guild Merchant is rumored to be held. High at the grim western head of the canyon yawns the dark, silent archway of Area K: The Shrine of Evil Chaos.',
    dmRuleNote:
      'B2 Dungeon Time Rule — Each exploration segment = 1 Turn (10 min). Every full melee also counts as 1 Turn. Remember to return to the Keep to divide treasure and claim XP!',
    choices: [
      {
        id: 'enter_cave_a',
        label: 'Area A (Lower North): Enter the Kobold Lair — best starting dungeon',
        hint: 'Tiny dog-men (Rumor #13) · Watch for tree ambush & 30\' pit trap!',
        nextNodeId: 'cave_a_entry',
        hideIfFlag: 'cleared_cave_a',
        turnsCost: 1,
      },
      {
        id: 'enter_cave_b',
        label: 'Area B (North Wall): Probe the Skull-Decorated Orc Lair',
        hint: 'First Orc tribe (Rumor #20) · Careful observation spots a disguised sentry!',
        nextNodeId: 'cave_b_entry',
        hideIfFlag: 'cleared_cave_b',
        turnsCost: 1,
      },
      {
        id: 'enter_cave_c',
        label: 'Area C (Mid-North): Explore the Second Orc Lair',
        hint: 'Rival Orc tribe · Look closely for trip-strings before walking in!',
        nextNodeId: 'cave_c_entry',
        hideIfFlag: 'cleared_cave_c',
        turnsCost: 1,
      },
      {
        id: 'enter_cave_d',
        label: 'Area D (Lower South): Enter the Goblin Lair',
        hint: 'Watch out for "Bree-Yark!" alarms and their mercenary Ogre ally (Rumor #4)',
        nextNodeId: 'cave_d_entry',
        hideIfFlag: 'cleared_cave_d',
        turnsCost: 1,
      },
      {
        id: 'enter_cave_e',
        label: 'Area E (South Slope): Approach the Sour-Smelling Ogre Cave',
        hint: 'Massive mercenary Ogre · Can be bribed with 25 gp or fought for rich loot!',
        nextNodeId: 'cave_e_entry',
        hideIfFlag: 'cleared_cave_e',
        turnsCost: 1,
      },
      {
        id: 'enter_cave_f',
        label: 'Area F (Upper South): Storm the Hobgoblin Lair — Missing Guild Merchant!',
        hint: 'Skull-adorned barred door · Room 24 holds the Guild Merchant & his wife!',
        nextNodeId: 'cave_f_entry',
        hideIfFlag: 'cleared_cave_f',
        turnsCost: 1,
      },
      {
        id: 'enter_cave_k',
        label: 'Area K (West End · Deadly): Enter the Shrine of Evil Chaos',
        hint: 'Final stronghold of the Chaos Cult, Undead Guards, Medusa Cell & High Priest!',
        nextNodeId: 'cave_k_entry',
        hideIfFlag: 'cleared_cave_k',
        turnsCost: 1,
      },
      {
        id: 'leave_ravine_to_keep',
        label: 'Retreat out of the ravine back to the Keep & Guild House',
        hint: 'Return safely to heal, sell loot, claim rewards, and level up!',
        nextNodeId: 'guild_house_hub',
        turnsCost: 6,
      },
    ],
  },

  // === AREA A: KOBOLDS ===
  cave_a_entry: {
    id: 'cave_a_entry',
    code: 'A · Kobold Entry',
    title: 'Area A: Mouth of the Kobold Lair',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 57.5, y: 39.2 },
    compassNote: 'Lower North Wall · Passage runs 30\' north into rough stone darkness',
    body: 'A low, smoky cave mouth opens beneath gnarled pines at the base of the northern slope. Faint yipping echoes from within, and the packed dirt floor 30 feet ahead looks oddly smooth across the full 10-foot width of the corridor. How does your Front Rank advance?',
    dmRuleNote:
      'B2 Area A Rule — 30\' inside lies a 10\' deep pit trap (3-in-6 front rank fall, 1d6 damage, lid snaps shut) UNLESS the party probes ahead with a 10\' pole!',
    choices: [
      {
        id: 'kobold_probe',
        label: 'Advance cautiously, probing the floor ahead with a 10-foot pole',
        hint: 'Safely springs the 30\' concealed pit trap without casualties! (2-in-6 tree ambush check)',
        action: 'kobold_enter_probe',
      },
      {
        id: 'kobold_rush',
        label: 'Charge straight down the dark corridor with swords drawn',
        hint: 'Risky! 3-in-6 chance Front Rank plunges into the concealed 10\' pit trap',
        action: 'kobold_enter_rush',
      },
      {
        id: 'kobold_back',
        label: 'Pull back to the Ravine Floor',
        nextNodeId: 'caves_ravine',
      },
    ],
  },

  cave_a_corridor: {
    id: 'cave_a_corridor',
    code: 'A · Rooms 1–2',
    title: 'Area A: Past the Pit — Guard Room & Giant Rats',
    chapter: 'Chapter 3 — Kobold Lair',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 59.0, y: 31.0 },
    compassNote: 'North 30\' past pit · Guard Room (#1) east, Garbage/Rat Den (#2) west',
    body: 'Beyond the bypassed pit trap, planks lean against the wall beside a branching tunnel. To the east flicker torchlights and kobold voices (Room 1); to the west rises the rank squeaking of giant rats amidst heaped bones (Room 2).',
    choices: [
      {
        id: 'fight_kobold_guards',
        label: 'Strike into Guard Room 1 & clear the Giant Rat Pack (Room 2)',
        hint: 'Flaming oil flasks panic Kobolds! Giant Rat leader wears a 400 gp jeweled silver chain',
        nextNodeId: 'cave_a_sanctum_approach',
        action: 'kobold_chieftain_fight',
        hideIfFlag: 'cleared_kobold_guards',
      },
      {
        id: 'a_corridor_back',
        label: 'Withdraw to the Ravine',
        nextNodeId: 'caves_ravine',
      },
    ],
  },

  cave_a_sanctum_approach: {
    id: 'cave_a_sanctum_approach',
    code: 'A · Rooms 4–5',
    title: 'Area A: Approach to the Kobold Chieftain\'s Hall',
    chapter: 'Chapter 3 — Kobold Lair',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 63.0, y: 29.0 },
    compassNote: 'East corridor turns north toward Guard Room (#4) & Chieftain Hall (#5)',
    body: 'With the outer sentries and giant rats routed, the smoky eastern corridor opens toward a heavily draped chamber where a towering chain-mailed Kobold Chieftain barks orders to his guards.',
    choices: [
      {
        id: 'storm_kobold_chief',
        label: 'Storm Room 5 and challenge the Kobold Chieftain!',
        hint: 'Guards a 1,200 gp Golden Gem-Chain & 150 gp Silk bolt',
        action: 'kobold_chieftain_fight',
      },
      {
        id: 'retreat_from_a_sanctum',
        label: 'Retreat with current spoils to the Ravine',
        nextNodeId: 'caves_ravine',
      },
    ],
  },

  cave_a_victory: {
    id: 'cave_a_victory',
    code: 'A · Cleared',
    title: 'Area A: Kobold Lair Cleared!',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 63.0, y: 29.0 },
    compassNote: 'Kobold Lair completely mapped & secured (1–4 weeks deserted per B2 rule)',
    body: 'The Kobold Chieftain crashes to the stone floor and the remaining tribe scatters into dark crawlspaces. Your band claims his magnificent 1,200 gp gem-encrusted golden chain, a locked chest of coins, and a hidden bolt of fine silk—a triumphant first dungeon victory!',
    choices: [
      { id: 'a_vic_ravine', label: 'Exit to the Caves of Chaos Ravine', nextNodeId: 'caves_ravine' },
      { id: 'a_vic_keep', label: 'March back to the Keep & Guild House to bank loot & tally XP', nextNodeId: 'guild_house_hub' },
    ],
  },

  // === AREA B: ORC TRIBE 1 ===
  cave_b_entry: {
    id: 'cave_b_entry',
    code: 'B · Orc Lair',
    title: 'Area B: The Wall of Decaying Skulls',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 74.5, y: 27.5 },
    compassNote: 'Northeast Cave Mouth · Wall 30\' north studded with skulls; sounds to West, quiet East',
    body: 'Thirty feet inside the rough cave mouth, the northern stone wall is checkered with niches holding human, elven, and dwarven skulls in grim decay. Voices rumble from a western passage while the east lies silent. Something about one dark niche at eye level seems subtly out of place...',
    choices: [
      {
        id: 'orc_b_inspect',
        label: 'Inspect the skull niches closely before advancing',
        hint: 'Spots the disguised Orc Watcher (Area g.) peering through a spyhole before he alerts Room 7!',
        action: 'orc_b_inspect_skulls',
      },
      {
        id: 'orc_b_charge',
        label: 'Advance immediately west toward the voices',
        hint: 'Watcher ducks down, swaps in a goblin head, and brings the Orc warband!',
        action: 'orc_b_charge',
      },
      { id: 'orc_b_back', label: 'Return to the Ravine', nextNodeId: 'caves_ravine' },
    ],
  },

  cave_b_victory: {
    id: 'cave_b_victory',
    code: 'B · Cleared',
    title: 'Area B: First Orc Tribe Broken!',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 74.5, y: 27.5 },
    compassNote: 'Rooms 7–12 mapped · Secret alcove uncovered behind leader\'s tapestry',
    body: 'With the massive Orc Leader defeated (or swayed), you pull aside the tapestry in Room 12 to uncover his secret treasure alcove: a Shield +1, locked iron chest of coins, a 700 gp gemmed ring, and a hidden Fireball scroll behind a loose boulder!',
    choices: [
      { id: 'b_vic_ravine', label: 'Return to the Ravine', nextNodeId: 'caves_ravine' },
      { id: 'b_vic_keep', label: 'Return to the Keep & Guild House', nextNodeId: 'guild_house_hub' },
    ],
  },

  // === AREA C: ORC TRIBE 2 ===
  cave_c_entry: {
    id: 'cave_c_entry',
    code: 'C · Rival Orcs',
    title: 'Area C: The Silent Passage of the Second Orc Tribe',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 48.2, y: 23.0 },
    compassNote: 'Upper-North Cave Mouth · Quiet entry passage running north',
    body: 'Unlike the other caves, no sentry stands visible at this dark entrance. The passage runs straight north into shadow—suspiciously silent. Thin glints catch the edge of your torchlight about 11 feet inside...',
    dmRuleNote: 'B2 Area C Rule — Nearly invisible trip-strings 11\' inside drop a 10\'×18\' weighted tarred net & alarm bells unless carefully searched!',
    choices: [
      {
        id: 'orc_c_check',
        label: 'Halt and carefully inspect the floor and ceiling 11 feet ahead',
        hint: 'Spotting and cutting the trip-strings avoids net entrapment and grabs surprise!',
        action: 'orc_c_check_strings',
      },
      {
        id: 'orc_c_walk',
        label: 'Stride briskly into the quiet tunnel',
        hint: 'Triggers the heavy tarred net & clanging metal alarm!',
        action: 'orc_c_walk_in',
      },
      { id: 'orc_c_back', label: 'Withdraw to the Ravine', nextNodeId: 'caves_ravine' },
    ],
  },

  cave_c_victory: {
    id: 'cave_c_victory',
    code: 'C · Cleared',
    title: 'Area C: Rival Orc Chieftain Defeated!',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 48.2, y: 23.0 },
    compassNote: 'Rooms 14–16 cleared · Plate-armored chief\'s quarters looted',
    body: 'Inside the plate-armored Orc Chief\'s quarters (Room 16), your party secures his magic Hand Axe +1, a sack of platinum coins tied with a genuine Rope of Climbing, and a tarnished silver-chased copper bowl.',
    choices: [
      { id: 'c_vic_ravine', label: 'Return to the Ravine', nextNodeId: 'caves_ravine' },
      { id: 'c_vic_keep', label: 'Return to the Keep & Guild House', nextNodeId: 'guild_house_hub' },
    ],
  },

  // === AREA D: GOBLINS ===
  cave_d_entry: {
    id: 'cave_d_entry',
    code: 'D · Goblin Lair',
    title: 'Area D: Worked Stone Tunnels of the Goblins',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 70.2, y: 63.8 },
    compassNote: 'Southeast Cave Mouth · Busy worked-stone corridors; secret passage links to Ogre (E) & Hobgoblins (F)',
    body: 'Natural cavern walls swiftly give way to bustling, torch-lit worked stone passages smelling of sour stew and damp leather. Ahead, chattering green-skinned goblins round a corner hauling stolen supply sacks. One spots your lanterns and inhales sharply to shout—"BREE-YARK!"',
    dmRuleNote: 'Remember Rumor #10 ("Bree-yark means we surrender") is FALSE! It is the goblin alarm cry that summons reinforcements and alerts the Mercenary Ogre!',
    choices: [
      {
        id: 'goblin_strike',
        label: 'Do not fall for "Bree-Yark!" — strike swiftly before they summon the Ogre!',
        hint: 'Engages the Goblin patrol & Chieftain (900 gp silver-gold tapestry)',
        action: 'goblin_bree_yark_ambush',
      },
      { id: 'goblin_back', label: 'Slip back out to the Ravine', nextNodeId: 'caves_ravine' },
    ],
  },

  cave_d_victory: {
    id: 'cave_d_victory',
    code: 'D · Cleared',
    title: 'Area D: Goblin Chieftain Routed!',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 70.2, y: 63.8 },
    compassNote: 'Rooms 17–21 cleared · Secret drawer under Chieftain\'s bench uncovered',
    body: 'Beneath a scaled-down wooden bench in Room 20, your Thief pries open a hidden drawer holding the tribe\'s greatest hoard: a finely woven tapestry shot with gold and silver thread worth 900 gp! You also spot a secret western door connecting toward the Ogre\'s cave.',
    choices: [
      { id: 'd_to_e', label: 'Slip through the secret door into the Mercenary Ogre\'s Cave (Area E)', nextNodeId: 'cave_e_entry', hideIfFlag: 'cleared_cave_e' },
      { id: 'd_vic_ravine', label: 'Return to the Ravine', nextNodeId: 'caves_ravine' },
    ],
  },

  // === AREA E: OGRE CAVE ===
  cave_e_entry: {
    id: 'cave_e_entry',
    code: 'E · Ogre Cave',
    title: 'Area E: The Mercenary Ogre\'s Cavern (Room 22)',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 61.0, y: 62.5 },
    compassNote: 'Mid-South Cave Mouth · Sour stench; bearskin bed southwest; giant leather sack east',
    speaker: 'Mercenary Ogre',
    body: 'A sour, musky odor greets you. What first looks like a sleeping giant bear in the southwest corner proves to be a stuffed bearskin bed—while in the eastern alcove sits a massive, scars-covered Ogre perched atop a bulging leather bag of seven loot sacks. He grunts greedily, hefting a massive iron-shod club: "Pay gold, little folk, or get smashed!"',
    choices: [
      {
        id: 'ogre_pay_bribe',
        label: 'Toss 25 gold pieces to the greedy Ogre to parley & pass safely (90% chance)',
        hint: 'B2 Room 22 Rule — Bribe of 20+ gp satisfies him once (he will not accept a second bribe!)',
        action: 'ogre_bribe',
        requireGold: 25,
      },
      {
        id: 'ogre_attack',
        label: 'Attack the Mercenary Ogre (HD 4+1, hp 25) to claim his treasure hoard!',
        hint: 'Guards 7 sacks of loot, 6 Magic Arrows +1, Potion of Invisibility & Cleric Scroll!',
        action: 'ogre_fight',
      },
      { id: 'ogre_leave', label: 'Back quietly out to the Ravine', nextNodeId: 'caves_ravine' },
    ],
  },

  cave_e_bribed: {
    id: 'cave_e_bribed',
    code: 'E · Parleyed',
    title: 'Area E: The Ogre Pockets Your Gold',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 61.0, y: 62.5 },
    compassNote: 'Ogre pacified for this visit (do not return empty-handed!)',
    body: 'The Ogre catches your purse mid-air, bites a gold orb with yellow tusks, and guffaws. "Good! Go bother the Hobgoblins next door—they got plump human merchant chained up for tonight\'s feast!" He waves you safely back toward the ravine.',
    choices: [
      { id: 'e_bribe_f', label: 'Head straight for the Hobgoblin Lair (Area F) to save the Merchant!', nextNodeId: 'cave_f_entry' },
      { id: 'e_bribe_ravine', label: 'Return to the Ravine Floor', nextNodeId: 'caves_ravine' },
    ],
  },

  cave_e_victory: {
    id: 'cave_e_victory',
    code: 'E · Cleared',
    title: 'Area E: The Mercenary Ogre Slain!',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 61.0, y: 62.5 },
    compassNote: 'Room 22 cleared · Bone heap searched for magic items',
    body: 'The towering Ogre crashes to the cavern floor! Inside his giant leather bag lie sacks of coins (including one bag of fake gold-washed lead coins!), a keg of brandy, and—hidden beneath a heap of old bones—6 Magic Arrows +1, a Potion of Invisibility, and a Cleric scroll!',
    choices: [
      { id: 'e_vic_ravine', label: 'Return to the Ravine', nextNodeId: 'caves_ravine' },
      { id: 'e_vic_keep', label: 'Return to the Keep & Guild House', nextNodeId: 'guild_house_hub' },
    ],
  },

  // === AREA F: HOBGOBLINS & GUILD MERCHANT RESCUE ===
  cave_f_entry: {
    id: 'cave_f_entry',
    code: 'F · Hobgoblin Lair',
    title: 'Area F: The Skull-Pinned Barred Door',
    chapter: 'Chapter 3 — The Guild Merchant\'s Trail',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 49.5, y: 74.0 },
    compassNote: 'Upper South Slope (50\' Contour) · Stout oaken door barred from within',
    body: 'Grinning skulls line the entry cavern walls, and several are nailed directly to a heavy, barred oaken door inscribed in jagged Common runes: "Come in — we\'d like to have you for dinner!" Faint cries for help drift from a chamber beyond the stone corridor—the Guild Merchant is scheduled for tonight\'s banquet!',
    dmRuleNote:
      'B2 Area F Rule — Careful inspection has a 1-in-6 chance per character to spot the secret outside release mechanism; forcing the bar alerts Guard Room 26!',
    choices: [
      {
        id: 'hob_inspect',
        label: 'Carefully examine the oaken doorframe for a secret bar-release mechanism',
        hint: 'Each party member gets a 1-in-6 check to open it silently and surprise the Torture Chamber!',
        action: 'hobgoblin_inspect_door',
      },
      {
        id: 'hob_force',
        label: 'Smash through the barred oaken door by brute strength!',
        hint: 'Loud! Alerts the Hobgoblin jailers ahead',
        action: 'hobgoblin_force_door',
      },
      { id: 'hob_back', label: 'Withdraw to the Ravine', nextNodeId: 'caves_ravine' },
    ],
  },

  cave_f_prisoners: {
    id: 'cave_f_prisoners',
    code: 'F · Room 24',
    title: 'Room 24: The Torture Chamber — Six Chained Prisoners!',
    chapter: 'Chapter 3 — The Guild Merchant Rescued',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 58.2, y: 86.2 },
    compassNote: 'Room 24 secured · Keys to prisoner chains hang on the southwest wall',
    speaker: 'Plump Guild Merchant & Wife',
    body: 'The hobgoblin jailers lie defeated beside the central fire pit! Snatching the iron key ring from the southwest wall, you inspect the six chained prisoners: (#1) the plump, half-dead Guild Merchant ("Save us and Guild Master Blackwood will pay 100 gp and Honorary Guild Status!"), (#2) a battered Orc promising to fight hobgoblins if handed a sword, (#3 & #6) two loyal merchant men-at-arms willing to serve for room & board, (#4) the Merchant\'s Wife ("I keep a Dagger +1 in my room at the Travelers Inn for our rescuers!"), and (#5) a wild-eyed, frothing Gnoll straining at his chains.',
    choices: [
      {
        id: 'free_humans_only',
        label: 'Free the Guild Merchant, his Wife, and his 2 loyal Men-at-Arms (leave the Orc & crazy Gnoll chained!)',
        hint: 'Safest choice! Merchant & Wife rescued + 1 loyal F1 retainer joins your band!',
        action: 'hobgoblin_free_all_cautious',
        hideIfFlag: 'rescued_merchant',
      },
      {
        id: 'free_everyone',
        label: 'Unlock all six prisoners, including the Orc and the wild-eyed Gnoll',
        hint: 'Risky! The crazy Gnoll immediately snatches a weapon and lunges at the party!',
        action: 'hobgoblin_free_everyone_blindly',
        hideIfFlag: 'rescued_merchant',
      },
      {
        id: 'push_hobgoblin_chief',
        label: 'Press deeper into Room 30 to confront the Hobgoblin Chieftain!',
        hint: 'Plate-armored Chief guards 600 gp belt, hidden iron chest & Wand of Paralyzation',
        action: 'hobgoblin_chief_fight',
        requireFlag: 'rescued_merchant',
        hideIfFlag: 'cleared_cave_f',
      },
      {
        id: 'escort_merchant_keep',
        label: 'Escort the rescued Guild Merchant & Wife straight back to the Keep & Guild House!',
        hint: 'Claim Corvus Blackwood\'s 100 gp + Honorary Status & the Wife\'s Dagger +1!',
        requireFlag: 'rescued_merchant',
        nextNodeId: 'guild_house_hub',
      },
    ],
  },

  cave_f_chief_victory: {
    id: 'cave_f_chief_victory',
    code: 'F · Cleared',
    title: 'Area F: Hobgoblin Chieftain Slain!',
    chapter: 'Chapter 3 — Caves of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 35.0, y: 82.0 },
    compassNote: 'Rooms 24–31 cleared · False bottom box & fireplace Wand of Paralyzation found',
    body: 'With the monstrous Hobgoblin Warlord fallen, your party uncovers the false bottom of his iron strongbox—brimming with platinum, gold, electrum, and a 100 gp gem—and pulls a concealed Wand of Paralyzation (7 charges) from the fireplace kindling!',
    choices: [
      { id: 'f_vic_keep', label: 'Escort the rescued Merchant back to Guild Master Corvus Blackwood (Area 16)!', nextNodeId: 'guild_house_hub' },
      { id: 'f_vic_ravine', label: 'Exit to the Caves of Chaos Ravine', nextNodeId: 'caves_ravine' },
    ],
  },

  // === AREA K: SHRINE OF EVIL CHAOS (CLIMAX) ===
  cave_k_entry: {
    id: 'cave_k_entry',
    code: 'K · Shrine Entry',
    title: 'Area K: Mouth of the Shrine of Evil Chaos',
    chapter: 'Chapter 4 — Heart of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 17.5, y: 55.0 },
    compassNote: 'West Ravine Head (75\' Contour) · 20\' wide passage with red-veined black rock & echoing floors',
    readAloud:
      'A faint, foul draft issues from the 20-foot cave mouth beyond a copse of obscenely twisted trees. Red strata intertwine with bulging black veins through the hewn walls, and your footsteps echo alarmingly across the smooth, worship-worn stone floors. A faint groaning and shrill piping drift from the dark interior.',
    body: 'Inside the vaulted halls ahead lie the Hall of Skeletons (Room 52), the bloodstained Chapel of Evil Chaos (Room 55), the iron-barred Prisoner Cell (Room 64), and the red-mirrored Temple of Evil Chaos (Room 58–59) where the High Priest of Erythnul / Iuz presides.',
    choices: [
      {
        id: 'k_hall_skeletons',
        label: 'Muffle your footsteps and enter the Hall of Skeletons (Room 52)',
        hint: 'A throne set with four 500 gp red garnets sits guarded by 12 mail-clad skeletons',
        action: 'shrine_stealth_enter',
        hideIfFlag: 'cleared_shrine_skeletons',
      },
      {
        id: 'k_go_sanctum',
        label: 'Proceed deeper into the Shrine Sanctum (Rooms 55, 58, 59 & 64)',
        requireFlag: 'cleared_shrine_skeletons',
        nextNodeId: 'cave_k_sanctum',
      },
      { id: 'k_back_ravine', label: 'Retreat to the Ravine Floor', nextNodeId: 'caves_ravine' },
    ],
  },

  cave_k_sanctum: {
    id: 'cave_k_sanctum',
    code: 'K · Inner Shrine',
    title: 'Area K: Crossroads of the Temple of Evil Chaos',
    chapter: 'Chapter 4 — Heart of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 11.2, y: 23.0 },
    compassNote: 'Inner Shrine · Chapel (55), Cell (64), Temple of Evil Chaos (58) & Priest Chambers (59)',
    body: 'Past the shattered skeletons, red-and-black checkered corridors branch three ways. To one side gleams a bloodstained altar holding four rich bronze vessels (Room 55 — remember Rumor #8: "Altars are very dangerous!"). Down a lower stair sits a locked iron cell door with a barred window (Room 64 — a "fair maiden" beckons from around the corner!). Ahead looms the vast domed Temple of Evil Chaos (Room 58), black candles waiting beside a massive black iron bell.',
    choices: [
      {
        id: 'k_temple_priest',
        label: 'Confront the Evil High Priest inside the Temple of Evil Chaos (Rooms 58–59)!',
        hint: 'Climactic battle against the High Priest (Snake Staff) & Undead Guard!',
        action: 'shrine_priest_fight',
      },
      {
        id: 'k_cell_mirror',
        label: 'Peer into Cell 64 using a polished steel mirror instead of direct sight',
        hint: 'Smart! Rumor #9 ("A fair maiden is imprisoned") is a deadly Medusa trap!',
        action: 'shrine_medusa_mirror',
        hideIfFlag: 'cleared_medusa',
      },
      {
        id: 'k_cell_look',
        label: 'Open Cell 64 directly to rescue the "fair maiden"',
        hint: 'Warning: direct gaze risks petrification!',
        action: 'shrine_medusa_look',
        hideIfFlag: 'cleared_medusa',
      },
      {
        id: 'k_chapel_touch',
        label: 'Inspect the bloodstained bronze vessels on the Chapel Altar (Room 55)',
        hint: 'Beware Rumor #8 — evil relics require Save vs. Magic at -2!',
        action: 'shrine_chapel_relics',
        hideIfFlag: 'inspected_chapel_55',
      },
      { id: 'k_retreat', label: 'Withdraw out of the Shrine to the Ravine', nextNodeId: 'caves_ravine' },
    ],
  },

  cave_k_medusa_victory: {
    id: 'cave_k_medusa_victory',
    code: 'K · Cell 64',
    title: 'Cell 64: The Captive Medusa Overcome!',
    chapter: 'Chapter 4 — Heart of Chaos',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 23.0, y: 69.0 },
    compassNote: 'Cell 64 cleared · Potion of Stone to Flesh recovered',
    body: 'Avoiding the serpent-haired monster\'s petrifying gaze, your band brings down the captive Medusa and recovers her hidden crystal vial—a Potion of Stone to Flesh containing six priceless doses!',
    choices: [
      { id: 'med_back_sanctum', label: 'Return to the Inner Shrine Crossroads', nextNodeId: 'cave_k_sanctum' },
    ],
  },

  cave_k_victory: {
    id: 'cave_k_victory',
    code: 'K · Cleared!',
    title: 'Victory! The Shrine of Evil Chaos Is Shattered!',
    chapter: 'Epilogue — Champions of the Borderlands',
    region: 'caves',
    mapId: 'map-caves',
    mapPin: { x: 9.5, y: 15.0 },
    compassNote: 'Temple of Evil Chaos broken · High Priest & Chaos Cult defeated!',
    body: 'The Evil High Priest collapses beneath the crimson-veined dome, his coiling Snake Staff clattering across the black flagstones as the black candles sputter out. Behind his wardrobe secret door you uncover his hidden hoard of gold and gems. The dark heart driving Chaos across the Borderlands has been broken—return in triumph to Guild Master Corvus Blackwood and Castellan Lord-Commander Kaelen Valorian!',
    choices: [
      {
        id: 'final_return_keep',
        label: 'March back in triumph to the Keep & Castellan\'s Great Hall!',
        nextNodeId: 'keep_castellan',
      },
      {
        id: 'final_keep_exploring',
        label: 'Continue exploring remaining Caves of Chaos complexes',
        nextNodeId: 'caves_ravine',
      },
    ],
  },
};
