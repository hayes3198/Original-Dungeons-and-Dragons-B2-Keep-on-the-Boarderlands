import React, { useMemo, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Compass,
  Crown,
  Dices,
  Flame,
  Heart,
  Map,
  Play,
  RotateCcw,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ActiveCombatState,
  ActiveEnemy,
  GreyhawkDate,
  StoryCharacter,
  StoryGameState,
  StoryLogEntry,
} from '../types';
import {
  CLASS_DEFAULTS,
  StoryChoice,
  STORY_NODES,
  createCombatEncounter,
  createInitialStoryState,
} from '../data/storyGameData';
import { B2_RUMORS } from '../data/b2Reference';
import { GREYHAWK_MERCENARY_NAMES, GREYHAWK_MONTHS, GREYHAWK_WEEKDAYS } from '../data/greyhawkKeep';
import { StoryPrepWizard } from './StoryPrepWizard';
import { rollRange } from '../utils/dice';
import { playGameSound } from '../utils/gameAudio';

interface StoryGameViewProps {
  game: StoryGameState;
  greyhawkDate: GreyhawkDate;
  onUpdateGame: (updater: (prev: StoryGameState) => StoryGameState) => void;
  onAdvanceDate: (days: number) => void;
  onOpenAtlasMap?: (mapId: string) => void;
}

const MAP_IMAGE_BY_ID: Record<'map-keep' | 'map-guild' | 'map-wilderness' | 'map-caves', { url: string; label: string; scale: string }> = {
  'map-guild': { url: '/assets/b2/map_guild_house.jpg', label: '16. Guild House Floor Plan', scale: '1 sq = 2 ft' },
  'map-keep': { url: '/assets/b2/map_keep.jpg', label: 'Map of the Keep', scale: '1 sq = 10 ft' },
  'map-wilderness': { url: '/assets/b2/map_wilderness.jpg', label: 'Borderlands Wilderness Map', scale: '1 sq = 100 yds' },
  'map-caves': { url: '/assets/b2/map_caves_of_chaos.jpg', label: 'Caves of Chaos Dungeon Map', scale: '1 sq = 10 ft' },
};

function rollDiceExpr(expr: string): number {
  const clean = expr.replace(/\s+/g, '').toLowerCase();
  const match = clean.match(/^(\d+)d(\d+)([+-]\d+)?$/);
  if (!match) {
    const fixed = Number(clean);
    return Number.isFinite(fixed) ? fixed : rollRange(1, 6);
  }
  const count = Number(match[1]);
  const sides = Number(match[2]);
  const mod = match[3] ? Number(match[3]) : 0;
  let total = mod;
  for (let i = 0; i < count; i++) {
    total += rollRange(1, sides);
  }
  return Math.max(1, total);
}

// B2 Page 19 Character Attack Table (1st-3rd level needs 19-AC; 4th+ needs 18-AC)
function neededToHitByChar(level: number, targetAc: number): number {
  const base = level >= 4 ? 18 : 19;
  return Math.min(20, Math.max(2, base - targetAc));
}

// B2 Page 19 Monster Attack Table
function neededToHitByMonster(hd: number, targetAc: number): number {
  const hdTier = hd <= 1 ? 0 : Math.min(6, Math.floor(hd));
  const base = 19 - hdTier;
  return Math.min(20, Math.max(2, base - targetAc));
}

function reputationLabel(rep: number): string {
  if (rep >= 3) return 'Borderlands Hero';
  if (rep === 2) return 'Trusted Ally';
  if (rep === 1) return 'Welcome';
  if (rep === 0) return 'Neutral';
  if (rep === -1) return 'Watched Closely';
  return 'Suspected Trouble';
}

function makeLog(
  turn: number,
  location: string,
  kind: StoryLogEntry['kind'],
  text: string,
  speaker?: string
): StoryLogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    turn,
    location,
    kind,
    speaker,
    text,
  };
}

export const StoryGameView: React.FC<StoryGameViewProps> = ({
  game,
  greyhawkDate,
  onUpdateGame,
  onAdvanceDate,
  onOpenAtlasMap,
}) => {
  const [rightTab, setRightTab] = useState<'map' | 'party' | 'supplies' | 'clues'>('map');
  const [confirmRestart, setConfirmRestart] = useState(false);

  const currentNode = STORY_NODES[game.currentNodeId] || STORY_NODES.start_gate;
  const activeMap = MAP_IMAGE_BY_ID[currentNode.mapId];

  const monthObj = GREYHAWK_MONTHS[greyhawkDate.monthIndex] || GREYHAWK_MONTHS[5];
  const weekday = GREYHAWK_WEEKDAYS[(greyhawkDate.dayOfMonth - 1) % 7];
  const formattedDate = `${weekday}, ${greyhawkDate.dayOfMonth} ${monthObj.name} CY ${greyhawkDate.year}`;

  const callerChar = useMemo(
    () => game.party.find((c) => c.isCaller && c.alive) || game.party.find((c) => c.alive) || game.party[0],
    [game.party]
  );
  const mapperChar = useMemo(
    () => game.party.find((c) => c.isMapper && c.alive) || game.party.find((c) => c.alive) || game.party[0],
    [game.party]
  );

  const livingParty = useMemo(() => game.party.filter((c) => c.alive), [game.party]);
  const cavesClearedCount = useMemo(
    () =>
      ['cleared_cave_a', 'cleared_cave_b', 'cleared_cave_c', 'cleared_cave_d', 'cleared_cave_e', 'cleared_cave_f', 'cleared_cave_k'].filter(
        (f) => game.flags[f]
      ).length,
    [game.flags]
  );

  // Start playing from Prep or Quick Start at verbatim START: -> Guild House #16
  const handleBeginAdventure = (quickStart = false) => {
    playGameSound('step', game.soundMuted);
    onUpdateGame((prev) => {
      let nextParty = prev.party.length > 0 ? [...prev.party] : createInitialStoryState().party;
      const usedRumors = new Set<number>(prev.discoveredRumorIds);

      // Ensure each character has a private starting rumor if quick-starting or missed Step 3
      nextParty = nextParty.map((char, idx) => {
        const updated = { ...char };
        if (idx === 0 && !nextParty.some((c) => c.isCaller)) updated.isCaller = true;
        if (idx === Math.min(1, nextParty.length - 1) && !nextParty.some((c) => c.isMapper)) updated.isMapper = true;
        if (!updated.startingRumorId && quickStart) {
          let r = rollRange(1, 20);
          let guard = 0;
          while (usedRumors.has(r) && guard < 25) {
            r = rollRange(1, 20);
            guard++;
          }
          usedRumors.add(r);
          updated.startingRumorId = r;
          updated.rumorShared = true;
        }
        return updated;
      });

      const sharedRumors = Array.from(
        new Set([
          ...prev.discoveredRumorIds,
          ...nextParty.filter((c) => c.rumorShared && c.startingRumorId).map((c) => c.startingRumorId as number),
        ])
      );

      // Module B2 Page 4 small-party bequest rule (2-3 PCs get magic dagger/arrows + healing potion)
      const pcCount = nextParty.filter((c) => c.role === 'PC').length;
      const smallPartyBeq = pcCount <= 3 && !prev.flags.small_party_bequest_applied;
      const nextSupplies = {
        ...prev.supplies,
        healingPotions: prev.supplies.healingPotions + (smallPartyBeq ? 1 : 0),
        magicItems: smallPartyBeq
          ? Array.from(new Set([...prev.supplies.magicItems, 'Family Bequest Dagger +1', '6 Magic Arrows +1']))
          : prev.supplies.magicItems,
      };

      const callerName = nextParty.find((c) => c.isCaller)?.name || nextParty[0]?.name || 'Party Caller';
      const initialLogs: StoryLogEntry[] = [
        makeLog(
          0,
          'START: · Main Gate',
          'narration',
          `Your band of ${nextParty.length} arrives before the Main Gate of the Keep on the Borderlands. ${callerName} steps forward as Party Caller.`
        ),
      ];
      if (smallPartyBeq) {
        initialLogs.unshift(
          makeLog(
            0,
            'Preparation Rule',
            'reward',
            'Small-party family bequest applied (Module B2, p. 2): received Dagger +1, 6 Magic Arrows +1, and +1 Potion of Healing.'
          )
        );
      }

      return {
        ...prev,
        phase: 'PLAYING',
        currentNodeId: 'start_gate',
        party: nextParty,
        supplies: nextSupplies,
        discoveredRumorIds: sharedRumors,
        flags: smallPartyBeq ? { ...prev.flags, small_party_bequest_applied: true } : prev.flags,
        journal: [...initialLogs, ...prev.journal].slice(0, 80),
      };
    });
  };

  const handleRestartGame = () => {
    setConfirmRestart(false);
    playGameSound('step', game.soundMuted);
    onUpdateGame(() => createInitialStoryState());
  };

  const handleUseHealingPotion = (charId: string) => {
    if (game.supplies.healingPotions <= 0) return;
    const heal = rollRange(1, 6) + 1;
    playGameSound('treasure', game.soundMuted);
    onUpdateGame((prev) => {
      const target = prev.party.find((c) => c.id === charId);
      if (!target || !target.alive) return prev;
      return {
        ...prev,
        supplies: { ...prev.supplies, healingPotions: prev.supplies.healingPotions - 1 },
        party: prev.party.map((c) =>
          c.id === charId ? { ...c, hp: Math.min(c.maxHp, c.hp + heal) } : c
        ),
        journal: [
          makeLog(prev.turnsElapsed, currentNode.code, 'reward', `${target.name} drinks a Potion of Healing and recovers ${heal} hp.`),
          ...prev.journal,
        ].slice(0, 80),
      };
    });
  };

  // === STORY CHOICE RESOLUTION ENGINE ===
  const handleSelectChoice = (choice: StoryChoice) => {
    if (choice.requireGold && game.gold < choice.requireGold) {
      playGameSound('warning', game.soundMuted);
      return;
    }

    onUpdateGame((prev) => {
      const node = STORY_NODES[prev.currentNodeId] || STORY_NODES.start_gate;
      let next: StoryGameState = {
        ...prev,
        turnsElapsed: prev.turnsElapsed + (choice.turnsCost || 0),
        flags: { ...prev.flags },
        supplies: {
          ...prev.supplies,
          magicItems: [...prev.supplies.magicItems],
          lootItems: [...prev.supplies.lootItems],
        },
        party: prev.party.map((c) => ({ ...c, spellsRemaining: [...c.spellsRemaining] })),
        discoveredRumorIds: [...prev.discoveredRumorIds],
        mappedRooms: [...prev.mappedRooms],
        journal: [...prev.journal],
      };

      const pushLog = (kind: StoryLogEntry['kind'], text: string, speaker?: string) => {
        next.journal = [makeLog(next.turnsElapsed, node.code, kind, text, speaker), ...next.journal].slice(0, 80);
      };

      const recordMappedNode = (targetId: string) => {
        const targetNode = STORY_NODES[targetId];
        if (!targetNode) return;
        if (!next.mappedRooms.some((m) => m.id === targetNode.id)) {
          next.mappedRooms = [
            ...next.mappedRooms,
            {
              id: targetNode.id,
              code: targetNode.code,
              name: targetNode.title,
              region: targetNode.region,
              compassNote: targetNode.compassNote,
            },
          ];
        }
      };

      const startCombat = (combat: ActiveCombatState) => {
        playGameSound('warning', next.soundMuted);
        next.phase = 'COMBAT';
        next.activeCombat = combat;
        pushLog('combat', `Combat begins: ${combat.title}!`);
      };

      const grantRumor = (trueOnly: boolean, sourceSpeaker: string) => {
        const pool = B2_RUMORS.filter(
          (r) => !next.discoveredRumorIds.includes(r.id) && (!trueOnly || r.isTrue)
        );
        const pick = pool.length > 0 ? pool[rollRange(0, pool.length - 1)] : B2_RUMORS[rollRange(0, B2_RUMORS.length - 1)];
        if (!next.discoveredRumorIds.includes(pick.id)) {
          next.discoveredRumorIds.push(pick.id);
        }
        pushLog('dialogue', `Rumor #${pick.id}: “${pick.text}”`, sourceSpeaker);
      };

      const restAndHeal = (days: number, minHeal: number, maxHeal: number, label: string) => {
        onAdvanceDate(days);
        next.daysElapsed += days;
        next.party = next.party.map((c) => {
          if (!c.alive) return c;
          const healed = rollRange(minHeal, maxHeal);
          const defaultSpells = CLASS_DEFAULTS[c.charClass].spells;
          return {
            ...c,
            hp: Math.min(c.maxHp, c.hp + healed),
            spellsRemaining: [...defaultSpells],
          };
        });
        playGameSound('treasure', next.soundMuted);
        pushLog('reward', `${label} Every living hero heals ${minHeal}–${maxHeal} hp and regains prepared spells.`);
      };

      const caller = next.party.find((c) => c.isCaller && c.alive)?.name || 'Your Caller';

      switch (choice.action) {
        // --- PROLOGUE START: GATE ---
        case 'gate_courteous': {
          playGameSound('step', next.soundMuted);
          next.keepReputation += 1;
          next.flags.entered_keep = true;
          pushLog(
            'dialogue',
            `${caller} speaks with courtesy, announcing every hero's name and pledging service to Law. Corporal Torin Grimsby grunts approvingly as Scribe Orin Quill enters your names in the ledger, and a lackey escorts you directly to Area 16: The Guild House.`,
            'Corporal Torin Grimsby'
          );
          break;
        }
        case 'gate_bold': {
          playGameSound('step', next.soundMuted);
          next.keepReputation += 1;
          next.flags.entered_keep = true;
          pushLog(
            'dialogue',
            `${caller} speaks boldly of breaking the monsters of the Caves. Corporal Torin grins beneath his helm—he admires outspoken, brave fighters—and waves you through to report to Guild Master Corvus Blackwood at Area 16.`,
            'Corporal Torin Grimsby'
          );
          break;
        }
        case 'gate_evasive': {
          playGameSound('warning', next.soundMuted);
          next.keepReputation -= 1;
          next.flags.entered_keep = true;
          pushLog(
            'warning',
            `Corporal Torin Grimsby narrows his eyes and cross-examines ${caller} sharply under the murder holes before grudgingly letting your party pass—under Watch scrutiny—toward Area 16: The Guild House.`,
            'Corporal Torin Grimsby'
          );
          break;
        }
        case 'gate_rude': {
          playGameSound('warning', next.soundMuted);
          next.keepReputation -= 2;
          next.flags.entered_keep = true;
          pushLog(
            'warning',
            `Crossbows click atop the Flanking Towers! Corporal Torin forces you to peace-bond every blade and sends a runner ahead to warn Guild Master Corvus Blackwood of your ill manners.`,
            'Corporal Torin Grimsby'
          );
          break;
        }

        // --- AREA 16: GUILD HOUSE ---
        case 'guild_accept_contract': {
          playGameSound('treasure', next.soundMuted);
          next.flags.accepted_guild_contract = true;
          next.guildStanding = 'Chartered';
          next.keepReputation = Math.max(next.keepReputation + 1, 1);
          if (!next.discoveredRumorIds.includes(1)) next.discoveredRumorIds.push(1);
          pushLog(
            'dialogue',
            `“Agreed,” says Guild Master Corvus Blackwood, sealing your Guild Charter in red wax. “Your transit fees are waived. Ask around the Boar & Flagon Tavern (#15) and Provisioner (#9), and bring our merchant home from the Caves alive!”`,
            'Corvus Blackwood'
          );
          break;
        }
        case 'guild_pay_dues': {
          const dues = rollRange(1, 6) + rollRange(1, 6);
          playGameSound('dice', next.soundMuted);
          next.gold = Math.max(0, next.gold - dues);
          next.flags.accepted_guild_contract = true;
          next.guildStanding = 'Chartered';
          next.keepReputation += 1;
          pushLog(
            'roll',
            `Rolled 2d6 Guild transit dues: paid ${dues} gp into Clerk Simeon's lockbox. Corvus Blackwood nods with cold respect and grants you full Guild House guest privileges.`
          );
          break;
        }
        case 'guild_inspect_office': {
          playGameSound('dice', next.soundMuted);
          next.flags.inspected_guild_office = true;
          const spotRoll = rollRange(1, 6);
          if (spotRoll <= 4) {
            pushLog(
              'roll',
              `Observation check (d6 = ${spotRoll}): Studying the Guild House floor plan carefully, you notice a subtle brass lever under Blackwood's west desk linked to a drop-chute beneath the dues chest, and hairline mortar seams inside the fireplace leading to his private bedroom—wise not to meddle under the eyes of 4 fanatical Guild guards!`
            );
          } else {
            pushLog(
              'roll',
              `Observation check (d6 = ${spotRoll}): Two fanatical Guild men-at-arms step closer to the oak railing as you linger near the dues chest. Better keep on Blackwood's good side!`
            );
          }
          break;
        }
        case 'guild_rest_dorm': {
          restAndHeal(1, 1, 3, '24 hours of quiet rest in the Guild House upper dormitory (no alcohol allowed).');
          break;
        }
        case 'guild_claim_reward': {
          playGameSound('victory', next.soundMuted);
          next.flags.claimed_guild_reward = true;
          next.gold += 100;
          next.unbankedTreasureXp += 100;
          next.guildStanding = 'Honorary';
          next.keepReputation = Math.max(next.keepReputation + 2, 3);
          pushLog(
            'reward',
            `Guild Master Corvus Blackwood rises in rare emotion, paying 100 gp in gleaming Greyhawk orbs and proclaiming your band Honorary Guild Members (exempt from all dues for 1 year)! Word immediately reaches the Inner Gatehouse—Castellan Kaelen Valorian invites you to a Feast!`
          );
          break;
        }

        // --- AREA 15: TAVERN ---
        case 'tavern_buy_mead': {
          playGameSound('dice', next.soundMuted);
          next.gold -= 1;
          grantRumor(true, 'Oswald "Oz" Barrelbelly (Area 15)');
          break;
        }
        case 'tavern_buy_beer': {
          playGameSound('dice', next.soundMuted);
          grantRumor(false, 'Oswald "Oz" Barrelbelly (scowls at Small Beer)');
          break;
        }
        case 'tavern_hire_merc': {
          if (next.party.length >= 9) {
            pushLog('warning', 'Your band is already at the maximum 9 members.');
            break;
          }
          const rollMerc = rollRange(1, 100);
          playGameSound('dice', next.soundMuted);
          if (rollMerc <= 75) {
            next.gold -= 15;
            const mercName = GREYHAWK_MERCENARY_NAMES[rollRange(0, GREYHAWK_MERCENARY_NAMES.length - 1)];
            const retainer: StoryCharacter = {
              id: `ret-${Date.now()}`,
              name: `${mercName} (Mercenary)`,
              charClass: 'Fighter',
              level: 1,
              str: 13,
              int: 9,
              wis: 9,
              dex: 11,
              con: 12,
              cha: 9,
              ac: 6,
              hp: 5,
              maxHp: 5,
              xp: 0,
              weapon: 'Sword & Dagger',
              weaponDmg: '1d6',
              armor: 'Leather & Shield',
              role: 'Retainer',
              marchingRank: 'Front',
              spellsRemaining: [],
              alive: true,
            };
            next.party.push(retainer);
            pushLog(
              'reward',
              `After buying a round of ale, ${mercName} (F1 Retainer, AC 6, 5 hp) swears sword-service for 1 sp/day + gear & 1/2 XP share!`
            );
          } else {
            pushLog('roll', `Tavern check (${rollMerc}%): No free mercenaries are seeking danger tonight—try again tomorrow!`);
          }
          break;
        }
        case 'tavern_meet_vip': {
          const r = rollRange(1, 6);
          playGameSound('dice', next.soundMuted);
          if (r === 1) {
            pushLog(
              'dialogue',
              'You spot a scarred "mercenary" buying rounds at the corner table—actually Captain Sir Brennan Kerr of the Inner Guard in disguise! He quietly warns you to watch for spies inside the Outer Bailey.',
              'Disguised Captain Brennan'
            );
          } else if (r === 2) {
            pushLog(
              'dialogue',
              'Corporal Torin Grimsby grumbles over a mug of ale: "Stay to the lowest northern cave first, kids. The Kobolds are nasty with pits, but they panic if you splash flaming oil!"',
              'Corporal Torin Grimsby'
            );
          } else if (r === 3 && !next.flags.hired_wanderer && next.party.length < 9) {
            next.flags.hired_wanderer = true;
            const wanderer: StoryCharacter = {
              id: `wanderer-${Date.now()}`,
              name: 'Rowan of Verbobonc (Wanderer)',
              charClass: 'Fighter',
              level: 2,
              str: 15,
              int: 10,
              wis: 10,
              dex: 12,
              con: 14,
              cha: 11,
              ac: 4,
              hp: 14,
              maxHp: 14,
              xp: 0,
              weapon: 'Sword & Crossbow',
              weaponDmg: '1d8',
              armor: 'Chain Mail & Shield',
              role: 'Retainer',
              marchingRank: 'Front',
              spellsRemaining: [],
              alive: true,
            };
            next.party.push(wanderer);
            playGameSound('treasure', next.soundMuted);
            pushLog(
              'reward',
              '10% VIP Roll! A seasoned 2nd-level Greyhawk Wanderer — Rowan of Verbobonc (F2, AC 4, 14 hp) — agrees to join your expedition for a 25% treasure share!'
            );
          } else {
            pushLog('narration', 'The Boar & Flagon hums with off-duty watchmen, Loftwick teamsters, and clinking tankards.');
          }
          break;
        }

        // --- AREA 17: CHAPEL ---
        case 'chapel_pray': {
          playGameSound('treasure', next.soundMuted);
          next.gold -= 5;
          next.keepReputation += 1;
          next.party = next.party.map((c) => (c.alive ? { ...c, hp: Math.min(c.maxHp, c.hp + 3) } : c));
          pushLog(
            'dialogue',
            'Father Anselm touches his cudgel-staff to your brows in St. Cuthbert\'s name. Each wounded hero recovers +3 hp.',
            'Curate Father Anselm'
          );
          break;
        }
        case 'chapel_ask_malakor': {
          playGameSound('dice', next.soundMuted);
          const trustRoll = rollRange(1, 100);
          if (next.keepReputation >= 1 && trustRoll <= 70) {
            next.flags.warned_about_malakor = true;
            if (!next.discoveredRumorIds.includes(11)) next.discoveredRumorIds.push(11);
            pushLog(
              'warning',
              `Father Anselm lowers his voice so his three young acolytes cannot hear: “Keep your own counsel—my acolytes admire Father Malakor in 7b, yet I distrust him deeply. Do NOT take him into the Caves at your back!”`,
              'Curate Father Anselm'
            );
          } else {
            pushLog(
              'dialogue',
              `Acolyte Jonas beams: “Father Malakor is a pious man who loves theology!” Father Anselm stays silent—earn higher Keep standing first.`,
              'Chapel of St. Cuthbert'
            );
          }
          break;
        }

        // --- AREA 7B: EVIL PRIEST ---
        case 'malakor_recruit': {
          playGameSound('warning', next.soundMuted);
          next.flags.malakor_recruited = true;
          const malakor: StoryCharacter = {
            id: 'npc-malakor-spy',
            name: 'Father Malakor "the Pious"',
            charClass: 'Cleric',
            level: 3,
            str: 13,
            int: 12,
            wis: 15,
            dex: 15,
            con: 14,
            cha: 14,
            ac: -1,
            hp: 18,
            maxHp: 18,
            xp: 0,
            weapon: 'Mace +1',
            weaponDmg: '1d6+1',
            armor: 'Plate +1 & Shield +1',
            role: 'Retainer',
            marchingRank: 'Rear',
            spellsRemaining: ['Cause Light Wounds', 'Light'],
            alive: true,
            isTraitor: true,
          };
          next.party.push(malakor);
          pushLog(
            'dialogue',
            'Father Malakor dons gleaming Plate Mail +1 and joins your rear rank with a warm smile. “Lead onward to the Caves of Chaos, my friends!”',
            'Father Malakor'
          );
          break;
        }
        case 'malakor_refuse': {
          playGameSound('step', next.soundMuted);
          pushLog('narration', 'You politely decline Father Malakor\'s Keoish wine and step back into the crisp courtyard air.');
          break;
        }

        // --- AREAS 9, 10, 7A: MARKET ---
        case 'provisioner_buy_oil': {
          playGameSound('step', next.soundMuted);
          next.gold -= 8;
          next.supplies.oilFlasks += 4;
          pushLog('reward', 'Bought 4 Flasks of Oil from Garrett Goodbarrel (8 gp).');
          break;
        }
        case 'provisioner_buy_rations': {
          playGameSound('step', next.soundMuted);
          next.gold -= 10;
          next.supplies.torches += 6;
          next.supplies.rations += 12;
          pushLog('reward', 'Bought 6 Torches & 12 Rations from Garrett Goodbarrel (10 gp).');
          break;
        }
        case 'provisioner_buy_pole': {
          playGameSound('step', next.soundMuted);
          next.gold -= 3;
          next.supplies.hasTenFootPole = true;
          next.supplies.hasRope50 = true;
          next.supplies.ironSpikes += 12;
          pushLog('reward', 'Bought 10-foot wooden pole, 50\' rope, and 12 iron spikes (3 gp).');
          break;
        }
        case 'trader_upgrade_armor': {
          const targetIdx = next.party.findIndex(
            (c) => c.alive && (c.charClass === 'Fighter' || c.charClass === 'Dwarf' || c.charClass === 'Cleric') && c.ac > 2
          );
          if (targetIdx === -1) {
            pushLog('narration', 'All eligible armored heroes already wear top-tier armor (AC 2 or better).');
            break;
          }
          playGameSound('treasure', next.soundMuted);
          next.gold -= 60;
          const hero = next.party[targetIdx];
          hero.ac = Math.max(2, hero.ac - 2);
          hero.armor = 'Plate Mail & Shield';
          pushLog('reward', `Master Korwin Vance outfits ${hero.name} in gleaming Plate Mail & Shield (new AC ${hero.ac})!`);
          break;
        }
        case 'trader_sell_loot': {
          if (next.supplies.lootItems.length === 0) {
            pushLog('narration', 'You have no recovered dungeon treasure items to appraise right now.');
            break;
          }
          playGameSound('treasure', next.soundMuted);
          let totalEarned = 0;
          const summaryParts: string[] = [];
          next.supplies.lootItems.forEach((item) => {
            let payout = Math.round(item.valueGp * 0.5);
            if (item.isFur) {
              // B2 Area 10 rule: Trader buys furs at 100% value if pressed!
              payout = item.valueGp;
              summaryParts.push(`${item.name} (${payout} gp — full fur/tapestry value from Korwin!)`);
            } else if (item.isGem) {
              // B2 Area 7a rule: Jewel merchant buys gems at 60%-90%
              const pct = (rollRange(1, 4) * 10 + 50) / 100;
              payout = Math.round(item.valueGp * pct);
              summaryParts.push(`${item.name} (${payout} gp at ${Math.round(pct * 100)}% from Master Darion)`);
            } else {
              summaryParts.push(`${item.name} (${payout} gp)`);
            }
            totalEarned += payout;
          });
          next.gold += totalEarned;
          next.unbankedTreasureXp += totalEarned;
          next.supplies.lootItems = [];
          pushLog('reward', `Sold recovered treasures for ${totalEarned} gp (+${totalEarned} unbanked Treasure XP): ${summaryParts.join(', ')}.`);
          break;
        }
        case 'session_tally_xp': {
          const totalPool = next.unbankedTreasureXp + next.unbankedMonsterXp;
          if (totalPool <= 0) {
            pushLog('narration', 'No unbanked treasure or monster XP to divide yet—return from a dungeon expedition first!');
            break;
          }
          playGameSound('victory', next.soundMuted);
          const survivors = next.party.filter((c) => c.alive && !c.isTraitor);
          const shares = survivors.reduce((acc, c) => acc + (c.role === 'PC' ? 1 : 0.5), 0) || 1;
          const fullShare = Math.round(totalPool / shares);
          const leveledUp: string[] = [];

          next.party = next.party.map((c) => {
            if (!c.alive || c.isTraitor) return c;
            const gain = c.role === 'PC' ? fullShare : Math.round(fullShare * 0.5);
            const newXp = c.xp + gain;
            const cfg = CLASS_DEFAULTS[c.charClass];
            let newLevel = c.level;
            let newMaxHp = c.maxHp;
            let newHp = c.hp;
            const threshold = c.level === 1 ? cfg.xpForL2 : cfg.xpForL2 * 2;
            if (newXp >= threshold && c.level < 3) {
              newLevel += 1;
              const hpGain = rollRange(Math.ceil(cfg.hitDie / 2), cfg.hitDie);
              newMaxHp += hpGain;
              newHp += hpGain;
              leveledUp.push(`${c.name} rises to Level ${newLevel} (+${hpGain} max HP)!`);
            }
            return { ...c, xp: newXp, level: newLevel, maxHp: newMaxHp, hp: newHp };
          });

          next.unbankedTreasureXp = 0;
          next.unbankedMonsterXp = 0;
          pushLog(
            'reward',
            `Session XP Divided (B2 p. 4–5): ${totalPool} XP total (${fullShare} XP per PC, ${Math.round(fullShare * 0.5)} XP per Retainer). ${
              leveledUp.length > 0 ? leveledUp.join(' ') : 'Keep adventuring toward Level 2!'
            }`
          );
          break;
        }

        // --- AREA 14: TRAVELERS INN ---
        case 'inn_rest_private': {
          next.gold -= 2;
          restAndHeal(1, 2, 3, '24 hours resting in private rooms at The Wayfarer\'s Rest (2 gp).');
          break;
        }
        case 'inn_rest_common': {
          next.gold -= 1;
          restAndHeal(1, 1, 3, '24 hours resting in the common room at The Wayfarer\'s Rest (1 gp).');
          break;
        }
        case 'inn_claim_dagger': {
          playGameSound('victory', next.soundMuted);
          next.flags.claimed_wife_dagger = true;
          next.supplies.magicItems.push('Merchant Wife\'s Dagger +1');
          pushLog(
            'reward',
            'The rescued Merchant\'s Wife presses a velvet-wrapped Dagger +1 into your Caller\'s hand with tears of gratitude!'
          );
          break;
        }

        // --- AREAS 18 & 27: CASTELLAN ---
        case 'castellan_feast': {
          const qualified =
            next.flags.rescued_merchant ||
            next.flags.cleared_cave_a ||
            next.flags.cleared_cave_f ||
            next.flags.cleared_cave_k ||
            next.gold >= 1000;
          if (!qualified) {
            playGameSound('warning', next.soundMuted);
            pushLog(
              'dialogue',
              'Sir Brennan Kerr shakes his head politely at the Inner Gatehouse: “Prove your valor first—rescue the missing Guild Merchant or clear a lair in the Caves of Chaos, and the Castellan will host you at feast!”',
              'Sir Brennan Kerr'
            );
            break;
          }
          playGameSound('victory', next.soundMuted);
          next.flags.attended_castellan_feast = true;
          next.gold += 100;
          next.keepReputation = 3;
          next.party = next.party.map((c) => (c.alive ? { ...c, hp: c.maxHp } : c));
          pushLog(
            'reward',
            'Castellan Lord-Commander Kaelen Valorian hosts a grand feast in the Great Hall! Curate Father Anselm blesses your band (full HP restored), and the Castellan awards 100 gp in mission stipends plus Inner Bailey Passes!'
          );
          if (next.flags.cleared_cave_k) {
            next.phase = 'VICTORY';
          }
          break;
        }
        case 'castellan_request_aid': {
          if (next.party.length >= 9) {
            pushLog('warning', 'Your band already stands at 9 strong—no room for additional troops.');
            break;
          }
          playGameSound('victory', next.soundMuted);
          next.flags.castellan_troops_joined = true;
          const magnus: StoryCharacter = {
            id: 'keep-sgt-magnus',
            name: 'Sgt. "Iron" Magnus (Keep Guard)',
            charClass: 'Fighter',
            level: 2,
            str: 17,
            int: 10,
            wis: 10,
            dex: 11,
            con: 15,
            cha: 10,
            ac: 2,
            hp: 16,
            maxHp: 16,
            xp: 0,
            weapon: 'Sword +1 & Dagger +1',
            weaponDmg: '1d8+2',
            armor: 'Chain, Shield +1 & Ring +1',
            role: 'Retainer',
            marchingRank: 'Front',
            spellsRemaining: [],
            alive: true,
          };
          next.party.push(magnus);
          pushLog(
            'reward',
            'True to B2 Section IV, Castellan Kaelen Valorian assigns Sergeant "Iron" Magnus (F2, AC 2, 16 hp, Sword +1) to march at your side against the Shrine of Evil Chaos!'
          );
          break;
        }

        // --- WILDERNESS & CAMPING ---
        case 'camp_with_watch': {
          const needed = Math.max(1, next.party.filter((c) => c.alive).length);
          next.supplies.rations = Math.max(0, next.supplies.rations - needed);
          const encCheck = rollRange(1, 6);
          if (encCheck === 1) {
            playGameSound('warning', next.soundMuted);
            pushLog('roll', 'Overnight watch check (1-in-6): Your sentinel spots prowling wolves in the dark and drives them off with a blazing torch—no surprise!');
          } else {
            restAndHeal(1, 1, 2, 'Overnight camp with rotating watch shifts passes safely (consumed rations).');
          }
          break;
        }
        case 'wild_lizard_approach': {
          startCombat(createCombatEncounter('wild_lizardmen'));
          break;
        }
        case 'wild_spiders_approach': {
          startCombat(createCombatEncounter('wild_spiders'));
          break;
        }
        case 'wild_hermit_wary': {
          pushLog('narration', 'Spotting the crouching mountain lion overhead in time, your front rank blocks the Mad Hermit\'s backstab!');
          startCombat(createCombatEncounter('wild_hermit'));
          break;
        }
        case 'wild_hermit_trust': {
          const victimIdx = next.party.findIndex((c) => c.alive && c.marchingRank === 'Rear');
          const idx = victimIdx >= 0 ? victimIdx : next.party.findIndex((c) => c.alive);
          if (idx >= 0) {
            const backstab = rollRange(2, 8);
            next.party[idx].hp = Math.max(1, next.party[idx].hp - backstab);
            pushLog('warning', `AMBUSH! The Mad Hermit strikes ${next.party[idx].name} from behind for ${backstab} damage and calls his leaping mountain lion!`);
          }
          startCombat(createCombatEncounter('wild_hermit'));
          break;
        }

        // --- CAVES OF CHAOS ENCOUNTERS ---
        case 'kobold_enter_probe': {
          const ambushRoll = rollRange(1, 6);
          if (ambushRoll <= 2) {
            pushLog('roll', `Tree ambush check (2-in-6 = ${ambushRoll}): Kobolds drop from the pines above! Meanwhile, your 10' pole safely reveals the 30' concealed pit trap ahead.`);
            startCombat(createCombatEncounter('kobold_ambush'));
          } else {
            playGameSound('step', next.soundMuted);
            pushLog('roll', `Your front rank taps ahead with the 10-foot pole—CLACK! A hidden 10-foot pit trap swings open safely 30' inside! You cross using kobold planks into Rooms 1–2.`);
            next.currentNodeId = 'cave_a_corridor';
            recordMappedNode('cave_a_corridor');
          }
          break;
        }
        case 'kobold_enter_rush': {
          const pitRoll = rollRange(1, 6);
          if (pitRoll <= 3) {
            const frontIdx = next.party.findIndex((c) => c.alive && c.marchingRank === 'Front');
            const idx = frontIdx >= 0 ? frontIdx : 0;
            const dmg = rollRange(1, 6);
            if (next.party[idx]) {
              next.party[idx].hp = Math.max(1, next.party[idx].hp - dmg);
            }
            pushLog('warning', `TRAP SPRUNG! Pit check (3-in-6 = ${pitRoll}): ${next.party[idx]?.name || 'Front hero'} plunges 10' into a concealed pit for ${dmg} damage! The clatter alerts Kobold Guards & Giant Rats!`);
          } else {
            pushLog('roll', `Lucky footing (d6 = ${pitRoll})! Your front rank barely leaps across the tipping pit lid—only to meet alert Kobold Guards!`);
          }
          startCombat(createCombatEncounter('kobold_guards'));
          break;
        }
        case 'kobold_chieftain_fight': {
          if (prev.currentNodeId === 'cave_a_corridor') {
            startCombat(createCombatEncounter('kobold_guards'));
          } else {
            startCombat(createCombatEncounter('kobold_chief'));
          }
          break;
        }
        case 'orc_b_inspect_skulls': {
          playGameSound('dice', next.soundMuted);
          pushLog('roll', 'Sharp eyes! One skull niche is actually a peering Orc Watcher (Area g.) behind gray canvas—you surprise him before he can flank you!');
          const enc = createCombatEncounter('orc_b_guards');
          enc.enemies[1].hp = 1; // Surprise damage!
          startCombat(enc);
          break;
        }
        case 'orc_b_charge': {
          pushLog('warning', 'The hidden Orc Watcher ducks down, replaces his head with a severed goblin skull, and summons the full guard!');
          startCombat(createCombatEncounter('orc_b_guards'));
          break;
        }
        case 'orc_c_check_strings': {
          playGameSound('dice', next.soundMuted);
          pushLog('roll', 'You spot and sever the nearly invisible trip-strings 11\' inside—disarming the heavy weighted net & alarm bells before confronting Tribe C!');
          startCombat(createCombatEncounter('orc_c_net'));
          break;
        }
        case 'orc_c_walk_in': {
          const frontIdx = next.party.findIndex((c) => c.alive);
          if (frontIdx >= 0) {
            next.party[frontIdx].hp = Math.max(1, next.party[frontIdx].hp - 2);
          }
          pushLog('warning', 'CLANG! A 10\'×18\' weighted tarred net drops onto your front rank as metal bells bring the rival Orcs rushing in 1 round!');
          startCombat(createCombatEncounter('orc_c_net'));
          break;
        }
        case 'goblin_bree_yark_ambush': {
          startCombat(createCombatEncounter('goblin_patrol'));
          break;
        }
        case 'ogre_bribe': {
          const r = rollRange(1, 100);
          playGameSound('dice', next.soundMuted);
          next.gold -= 25;
          if (r <= 90) {
            next.flags.bribed_ogre = true;
            next.currentNodeId = 'cave_e_bribed';
            recordMappedNode('cave_e_bribed');
            pushLog('dialogue', `Ogre Bribe Roll (${r}% <= 90%): The greedy Ogre pockets your 25 gp and points you toward the Hobgoblin Torture Chamber!`);
          } else {
            pushLog('warning', `Ogre Bribe Roll (${r}%): The Ogre laughs, pockets your coins, and swings his club anyway!`);
            startCombat(createCombatEncounter('ogre_lair'));
          }
          break;
        }
        case 'ogre_fight': {
          startCombat(createCombatEncounter('ogre_lair'));
          break;
        }
        case 'hobgoblin_inspect_door': {
          playGameSound('dice', next.soundMuted);
          const checks = next.party.filter((c) => c.alive).map(() => rollRange(1, 6));
          const found = checks.some((r) => r === 1) || next.party.some((c) => c.charClass === 'Thief' || c.charClass === 'Elf');
          if (found) {
            pushLog('roll', `Door inspection (${checks.join(', ')}): You find the concealed release pin, slide the heavy oak bar silently aside, and storm straight into Room 24 with surprise!`);
          } else {
            pushLog('roll', `Door inspection (${checks.join(', ')}): No hidden latch spotted—you lever the heavy door open with a loud creak, alerting the Hobgoblin Torturers!`);
          }
          startCombat(createCombatEncounter('hobgoblin_torture'));
          break;
        }
        case 'hobgoblin_force_door': {
          pushLog('warning', 'CRASH! Three mighty blows shatter the oaken bar—alerting the Hobgoblin jailers ahead in Room 24!');
          startCombat(createCombatEncounter('hobgoblin_torture'));
          break;
        }
        case 'hobgoblin_free_all_cautious': {
          playGameSound('victory', next.soundMuted);
          next.flags.rescued_merchant = true;
          next.flags.rescued_merchant_wife = true;
          if (next.party.length < 9) {
            next.party.push({
              id: `guard-rescued-${Date.now()}`,
              name: 'Alden (Rescued Guild Guard)',
              charClass: 'Fighter',
              level: 1,
              str: 13,
              int: 10,
              wis: 10,
              dex: 11,
              con: 12,
              cha: 10,
              ac: 7,
              hp: 5,
              maxHp: 5,
              xp: 0,
              weapon: 'Hobgoblin Sword',
              weaponDmg: '1d6',
              armor: 'Scavenged Leather',
              role: 'Retainer',
              marchingRank: 'Middle',
              spellsRemaining: [],
              alive: true,
            });
          }
          pushLog(
            'reward',
            'You unlock the Guild Merchant, his Wife, and his loyal guard Alden (who swears 1 year of free service for room & board!), wisely leaving the treacherous Orc and frothing Gnoll chained!'
          );
          break;
        }
        case 'hobgoblin_free_everyone_blindly': {
          playGameSound('warning', next.soundMuted);
          next.flags.rescued_merchant = true;
          next.flags.rescued_merchant_wife = true;
          const frontIdx = next.party.findIndex((c) => c.alive);
          const dmg = rollRange(1, 6);
          if (frontIdx >= 0) {
            next.party[frontIdx].hp = Math.max(1, next.party[frontIdx].hp - dmg);
          }
          pushLog(
            'warning',
            `The Orc grabs a spear and flees to Area B while the Crazy Gnoll slashes ${next.party[frontIdx]?.name} for ${dmg} damage before being cut down! The Guild Merchant and his Wife are safely freed.`
          );
          break;
        }
        case 'hobgoblin_chief_fight': {
          startCombat(createCombatEncounter('hobgoblin_chief'));
          break;
        }

        // --- AREA K: SHRINE OF EVIL CHAOS ---
        case 'shrine_stealth_enter': {
          pushLog('narration', 'As you step onto the garnet-set dais in Room 52, twelve mail-clad skeletons clatter to unholy life!');
          startCombat(createCombatEncounter('shrine_skeletons'));
          break;
        }
        case 'shrine_chapel_relics': {
          next.flags.inspected_chapel_55 = true;
          const saveRoll = rollRange(1, 20) - 2;
          playGameSound('dice', next.soundMuted);
          if (saveRoll >= 13) {
            pushLog(
              'roll',
              `Save vs. Magic at -2 (rolled ${saveRoll}): A chilling wave of ancient evil washes from the bloodstained bronze vessels! Remembering Rumor #8, you immediately set them down untouched.`
            );
          } else {
            const idx = next.party.findIndex((c) => c.alive);
            if (idx >= 0) next.party[idx].hp = Math.max(1, next.party[idx].hp - 3);
            pushLog(
              'warning',
              `Save vs. Magic at -2 (rolled ${saveRoll}): Dark whispers sear ${next.party[idx]?.name}'s mind (-3 hp) before your Cleric snaps the cursed bronze goblet from their fingers!`
            );
          }
          break;
        }
        case 'shrine_medusa_mirror': {
          playGameSound('step', next.soundMuted);
          pushLog('narration', 'Using a polished steel mirror, you spot writhing venomous snakes around the "fair maiden\'s" head—a Medusa! Your band averts its gaze and strikes safely!');
          startCombat(createCombatEncounter('shrine_medusa'));
          break;
        }
        case 'shrine_medusa_look': {
          const saveRoll = rollRange(1, 20);
          playGameSound('warning', next.soundMuted);
          if (saveRoll >= 14) {
            pushLog('roll', `Save vs. Turn to Stone (d20 = ${saveRoll}): Narrowly averting your eyes from the Medusa's serpent hair, you dive into battle!`);
          } else {
            const idx = next.party.findIndex((c) => c.alive);
            if (idx >= 0) next.party[idx].hp = Math.max(1, Math.floor(next.party[idx].hp / 2));
            pushLog('warning', `Save vs. Stone (d20 = ${saveRoll}): The Medusa's terrifying gaze rattles ${next.party[idx]?.name} (half HP) as she lunges with asp-hair!`);
          }
          startCombat(createCombatEncounter('shrine_medusa'));
          break;
        }
        case 'shrine_priest_fight': {
          startCombat(createCombatEncounter('shrine_priest'));
          break;
        }

        default: {
          playGameSound('step', next.soundMuted);
          break;
        }
      }

      if (choice.nextNodeId && next.phase === 'PLAYING') {
        next.currentNodeId = choice.nextNodeId;
        recordMappedNode(choice.nextNodeId);
      }

      return next;
    });
  };

  // === BASIC D&D TACTICAL COMBAT ENGINE ===
  const resolveCombatAction = (mode: 'attack' | 'sleep' | 'heal' | 'turn_undead' | 'oil' | 'parley' | 'retreat') => {
    if (!game.activeCombat) return;

    onUpdateGame((prev) => {
      if (!prev.activeCombat) return prev;
      const combat: ActiveCombatState = {
        ...prev.activeCombat,
        enemies: prev.activeCombat.enemies.map((e) => ({ ...e })),
        combatLog: [...prev.activeCombat.combatLog],
      };
      let party = prev.party.map((c) => ({ ...c, spellsRemaining: [...c.spellsRemaining] }));
      let supplies = {
        ...prev.supplies,
        magicItems: [...prev.supplies.magicItems],
        lootItems: [...prev.supplies.lootItems],
      };
      let gold = prev.gold;
      const flags = { ...prev.flags };
      const logRound = (msg: string) => {
        combat.combatLog = [msg, ...combat.combatLog].slice(0, 30);
      };

      // RETREAT
      if (mode === 'retreat') {
        playGameSound('step', prev.soundMuted);
        return {
          ...prev,
          phase: 'PLAYING',
          currentNodeId: combat.retreatNodeId,
          activeCombat: null,
          turnsElapsed: prev.turnsElapsed + 1,
          journal: [
            makeLog(prev.turnsElapsed + 1, combat.title, 'combat', 'Your band executes a fighting retreat to safety (1 Turn elapsed).'),
            ...prev.journal,
          ].slice(0, 80),
        };
      }

      // PARLEY / BRIBE
      if (mode === 'parley' && combat.canParley) {
        playGameSound('dice', prev.soundMuted);
        if (combat.bribeCostGp && gold >= combat.bribeCostGp) {
          gold -= combat.bribeCostGp;
          const roll = rollRange(1, 100);
          if (roll <= 90) {
            return {
              ...prev,
              phase: 'PLAYING',
              gold,
              currentNodeId: combat.bribeSuccessNodeId || combat.retreatNodeId,
              activeCombat: null,
              turnsElapsed: prev.turnsElapsed + 1,
              journal: [
                makeLog(prev.turnsElapsed + 1, combat.title, 'dialogue', `Bribe succeeded (${roll}% <= 90%)! Paid ${combat.bribeCostGp} gp and ended hostilities.`),
                ...prev.journal,
              ].slice(0, 80),
            };
          }
          logRound(`Bribe failed (${roll}%) — the foe pockets your gold and keeps attacking!`);
        } else {
          const reaction = rollRange(1, 6) + rollRange(1, 6);
          if (reaction >= 9) {
            return {
              ...prev,
              phase: 'PLAYING',
              currentNodeId: combat.victoryNodeId,
              activeCombat: null,
              turnsElapsed: prev.turnsElapsed + 1,
              journal: [
                makeLog(prev.turnsElapsed + 1, combat.title, 'dialogue', `2d6 Reaction Roll = ${reaction}! You exploit tribal rivalries and win safe passage!`),
                ...prev.journal,
              ].slice(0, 80),
            };
          }
          logRound(`2d6 Reaction Roll = ${reaction} — the enemy snarls and refuses to parley!`);
        }
      }

      // FATHER MALAKOR'S SECRET BETRAYAL (B2 Area 7b Rule!)
      const traitorIdx = party.findIndex((c) => c.alive && c.isTraitor);
      if (combat.malakorBetrayalEligible && traitorIdx >= 0 && combat.round >= 2 && !flags.malakor_betrayed) {
        flags.malakor_betrayed = true;
        party[traitorIdx].alive = false; // switches sides into enemy list!
        const victim = party.find((c) => c.alive && !c.isTraitor);
        const wound = rollRange(2, 7);
        if (victim) victim.hp = Math.max(1, victim.hp - wound);
        combat.enemies.push({
          id: 'malakor-traitor-boss',
          name: 'TRAITOR: Father Malakor (Erythnul Spy!)',
          ac: -1,
          hd: 3,
          hp: 18,
          maxHp: 18,
          damage: '1d6+1',
          morale: 10,
          xpEach: 65,
        });
        playGameSound('warning', prev.soundMuted);
        logRound(`TREACHERY! Father Malakor laughs wickedly, casts Cause Light Wounds on ${victim?.name || 'your rear rank'} (-${wound} hp), and joins the monsters!`);
      }

      // PLAYER SPECIAL ACTIONS
      if (mode === 'sleep') {
        const caster = party.find((c) => c.alive && c.spellsRemaining.includes('Sleep'));
        if (caster) {
          caster.spellsRemaining = caster.spellsRemaining.filter((s) => s !== 'Sleep');
          let hdBudget = rollRange(1, 8) + rollRange(1, 8);
          let sleptCount = 0;
          combat.enemies.forEach((e) => {
            if (e.hp > 0 && !e.asleep && !e.fled && !e.turned && !e.isUndead && e.hd <= 4.5 && hdBudget >= Math.max(1, Math.floor(e.hd))) {
              e.asleep = true;
              hdBudget -= Math.max(1, Math.floor(e.hd));
              sleptCount++;
            }
          });
          playGameSound('treasure', prev.soundMuted);
          logRound(`${caster.name} casts SLEEP (2d8 HD, no save)! ${sleptCount} enemy combatant(s) slump into magical slumber!`);
        }
      } else if (mode === 'heal') {
        const healer = party.find((c) => c.alive && c.spellsRemaining.includes('Cure Light Wounds'));
        const wounded = [...party]
          .filter((c) => c.alive && !c.isTraitor && c.hp < c.maxHp)
          .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (healer && wounded) {
          healer.spellsRemaining = healer.spellsRemaining.filter((s) => s !== 'Cure Light Wounds');
          const amt = rollRange(1, 6) + 1;
          wounded.hp = Math.min(wounded.maxHp, wounded.hp + amt);
          playGameSound('treasure', prev.soundMuted);
          logRound(`${healer.name} casts Cure Light Wounds on ${wounded.name} (+${amt} hp, now ${wounded.hp}/${wounded.maxHp}).`);
        }
      } else if (mode === 'turn_undead') {
        const cleric = party.find((c) => c.alive && c.charClass === 'Cleric' && !c.isTraitor);
        if (cleric) {
          const roll = rollRange(1, 6) + rollRange(1, 6);
          const needed = cleric.level >= 2 ? 7 : 9; // Shrine undead wear amulets (+1 tier harder!)
          playGameSound('dice', prev.soundMuted);
          if (roll >= needed) {
            let turned = 0;
            const maxTurn = rollRange(2, 12);
            combat.enemies.forEach((e) => {
              if (e.isUndead && e.hp > 0 && !e.turned && turned < maxTurn) {
                e.turned = true;
                turned++;
              }
            });
            logRound(`${cleric.name} raises holy symbol (2d6 = ${roll} vs ${needed}): ${turned} undead recoil and flee in terror!`);
          } else {
            logRound(`${cleric.name} attempts to Turn Undead (2d6 = ${roll} vs ${needed}) — their dark amulets resist!`);
          }
        }
      } else if (mode === 'oil') {
        if (supplies.oilFlasks > 0) {
          supplies.oilFlasks -= 1;
          const fireDmg = rollRange(1, 8);
          const activeTarget = combat.enemies.find((e) => e.hp > 0 && !e.asleep && !e.fled && !e.turned);
          if (activeTarget) {
            activeTarget.hp = Math.max(0, activeTarget.hp - fireDmg);
          }
          playGameSound('hit', prev.soundMuted);
          if (combat.koboldOilFlee) {
            let fled = 0;
            combat.enemies.forEach((e) => {
              if (e.hp > 0 && e.name.toLowerCase().includes('kobold') && rollRange(1, 6) <= 4) {
                e.fled = true;
                fled++;
              }
            });
            logRound(`FLAMING OIL! Deals ${fireDmg} fire damage—and true to B2 Kobold tactics, ${fled} panicked kobold(s) flee the flames!`);
          } else {
            logRound(`FLAMING OIL! Splashes ${activeTarget?.name || 'the front foe'} for ${fireDmg} burning damage!`);
          }
        }
      }

      // STANDARD PARTY ATTACKS (every living PC/retainer attacks on 'attack', or others fight while caster casts)
      const partyInit = rollRange(1, 6);
      const monsterInit = rollRange(1, 6);
      const partyActsFirst = partyInit >= monsterInit;

      const runPartyAttacks = () => {
        const magicBonus = supplies.magicItems.some((m) => m.includes('Dagger +1') || m.includes('Hand Axe +1') || m.includes('Arrows +1')) ? 1 : 0;
        let hits = 0;
        let dmgTotal = 0;
        party.forEach((hero) => {
          if (!hero.alive || hero.isTraitor) return;
          const target = combat.enemies.find((e) => e.hp > 0 && !e.asleep && !e.fled && !e.turned);
          if (!target) return;
          const strBonus = hero.str >= 16 ? 2 : hero.str >= 13 ? 1 : 0;
          const needed = neededToHitByChar(hero.level, target.ac);
          const d20 = rollRange(1, 20);
          if (d20 === 20 || (d20 !== 1 && d20 + strBonus + magicBonus >= needed)) {
            const dmg = Math.max(1, rollDiceExpr(hero.weaponDmg) + strBonus + magicBonus);
            target.hp = Math.max(0, target.hp - dmg);
            hits++;
            dmgTotal += dmg;
          }
        });
        if (hits > 0) {
          playGameSound('hit', prev.soundMuted);
          logRound(`Round ${combat.round} (Init ${partyInit} vs ${monsterInit}): Party lands ${hits} strike(s) for ${dmgTotal} total damage!`);
        } else {
          playGameSound('miss', prev.soundMuted);
          logRound(`Round ${combat.round} (Init ${partyInit} vs ${monsterInit}): Party swings wide against enemy defenses.`);
        }
      };

      const runEnemyAttacks = () => {
        const activeFoes = combat.enemies.filter((e) => e.hp > 0 && !e.asleep && !e.fled && !e.turned);
        if (activeFoes.length === 0) return;

        // Basic D&D 2d6 Morale Check (on first casualty or half strength)
        const defeatedCount = combat.enemies.filter((e) => e.hp <= 0 || e.asleep || e.fled || e.turned).length;
        const firstCheckNeeded = defeatedCount >= 1 && !combat.enemies[0]?.moraleCheckedFirst;
        const halfCheckNeeded = defeatedCount >= Math.ceil(combat.initialEnemyCount / 2) && !combat.enemies[0]?.moraleCheckedHalf;

        if (firstCheckNeeded || halfCheckNeeded) {
          combat.enemies.forEach((e) => {
            if (firstCheckNeeded) e.moraleCheckedFirst = true;
            if (halfCheckNeeded) e.moraleCheckedHalf = true;
          });
          const moraleRoll = rollRange(1, 6) + rollRange(1, 6);
          const avgMorale = activeFoes[0].morale;
          if (moraleRoll > avgMorale) {
            activeFoes.forEach((e) => {
              e.fled = true;
            });
            logRound(`MORALE BROKEN (2d6 = ${moraleRoll} > ML ${avgMorale})! Surviving enemies throw down their spears and flee!`);
            return;
          }
        }

        let enemyHits = 0;
        let enemyDmgTotal = 0;
        const fallenNames: string[] = [];

        activeFoes.forEach((enemy) => {
          // Prefer Front rank, then Middle, then Rear
          const front = party.filter((c) => c.alive && !c.isTraitor && c.marchingRank === 'Front');
          const mid = party.filter((c) => c.alive && !c.isTraitor && c.marchingRank === 'Middle');
          const rear = party.filter((c) => c.alive && !c.isTraitor && c.marchingRank === 'Rear');
          const targetPool = front.length > 0 ? front : mid.length > 0 ? mid : rear;
          if (targetPool.length === 0) return;
          const target = targetPool[rollRange(0, targetPool.length - 1)];

          const needed = neededToHitByMonster(enemy.hd, target.ac);
          const d20 = rollRange(1, 20);
          if (d20 === 20 || (d20 !== 1 && d20 >= needed)) {
            const dmg = rollDiceExpr(enemy.damage);
            target.hp = Math.max(0, target.hp - dmg);
            enemyHits++;
            enemyDmgTotal += dmg;
            if (target.hp === 0) {
              target.alive = false;
              fallenNames.push(target.name);
            }
          }
        });

        if (enemyHits > 0) {
          logRound(
            `Enemies counterattack: ${enemyHits} hit(s) for ${enemyDmgTotal} damage!${
              fallenNames.length > 0 ? ` FALLEN: ${fallenNames.join(', ')}!` : ''
            }`
          );
        } else {
          logRound('Enemies lunge forward, but your Front Rank shields deflect every blow!');
        }
      };

      if (mode === 'attack') {
        if (partyActsFirst) {
          runPartyAttacks();
          runEnemyAttacks();
        } else {
          runEnemyAttacks();
          runPartyAttacks();
        }
      } else {
        // Enemy still reacts after special action unless all neutralized
        runEnemyAttacks();
      }

      combat.round += 1;

      // CHECK DEFEAT
      const anySurvivor = party.some((c) => c.alive && !c.isTraitor);
      if (!anySurvivor) {
        playGameSound('warning', prev.soundMuted);
        return {
          ...prev,
          phase: 'DEFEAT',
          party,
          activeCombat: combat,
          journal: [
            makeLog(prev.turnsElapsed + 1, combat.title, 'warning', 'Every adventurer has fallen in the Borderlands. Dead characters cannot be brought back to life here.'),
            ...prev.journal,
          ].slice(0, 80),
        };
      }

      // CHECK VICTORY (all enemies dead, asleep, turned, or fled)
      const remainingActive = combat.enemies.filter((e) => e.hp > 0 && !e.asleep && !e.fled && !e.turned);
      if (remainingActive.length === 0) {
        playGameSound('victory', prev.soundMuted);
        const monsterXp = combat.enemies.reduce((sum, e) => sum + e.xpEach, 0);
        const gpFound = combat.rewardGp || 0;
        const newLoot = (combat.rewardItems || []).map((item, idx) => ({
          id: `loot-${Date.now()}-${idx}`,
          ...item,
        }));
        const newMagic = combat.rewardMagicItems || [];

        if (combat.flagOnVictory) {
          flags[combat.flagOnVictory] = true;
        }

        const nextMapped = prev.mappedRooms.map((m) =>
          m.id === combat.victoryNodeId ? { ...m, cleared: true } : m
        );
        const victoryNode = STORY_NODES[combat.victoryNodeId];
        if (victoryNode && !nextMapped.some((m) => m.id === victoryNode.id)) {
          nextMapped.push({
            id: victoryNode.id,
            code: victoryNode.code,
            name: victoryNode.title,
            region: victoryNode.region,
            compassNote: victoryNode.compassNote,
            cleared: true,
          });
        }

        const rewardSummaryParts = [`+${monsterXp} Monster XP`];
        if (gpFound > 0) rewardSummaryParts.push(`+${gpFound} gp`);
        if (newLoot.length > 0) rewardSummaryParts.push(`${newLoot.length} treasure item(s)`);
        if (newMagic.length > 0) rewardSummaryParts.push(`Magic: ${newMagic.join(', ')}`);

        return {
          ...prev,
          phase: 'PLAYING',
          currentNodeId: combat.victoryNodeId,
          party,
          gold: gold + gpFound,
          unbankedMonsterXp: prev.unbankedMonsterXp + monsterXp,
          unbankedTreasureXp: prev.unbankedTreasureXp + gpFound,
          supplies: {
            ...supplies,
            lootItems: [...supplies.lootItems, ...newLoot],
            magicItems: Array.from(new Set([...supplies.magicItems, ...newMagic])),
          },
          flags,
          mappedRooms: nextMapped,
          turnsElapsed: prev.turnsElapsed + 1, // B2 rule: 1 melee = 1 full 10-min turn
          activeCombat: null,
          journal: [
            makeLog(
              prev.turnsElapsed + 1,
              combat.title,
              'reward',
              `VICTORY! ${rewardSummaryParts.join(' · ')} (1 Turn elapsed for recovery & bandaging).`
            ),
            ...prev.journal,
          ].slice(0, 80),
        };
      }

      return {
        ...prev,
        party,
        gold,
        supplies,
        flags,
        activeCombat: combat,
      };
    });
  };

  // === PHASE 1: TITLE SCREEN ===
  if (game.phase === 'TITLE') {
    const hasProgress = game.journal.length > 0;
    return (
      <div className="space-y-8">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span>Interactive Campaign RPG</span>
                <span aria-hidden="true">·</span>
                <span>Dungeon Module B2</span>
                <span aria-hidden="true">·</span>
                <span>World of Greyhawk CY 576</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight max-w-2xl">
                The Keep on the Borderlands: Story Adventure
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Play Gary Gygax&apos;s classic D&amp;D Basic Set module as a story-driven interactive campaign. Follow the
                official <strong>Preparation for the Use of the Module</strong> rules—roll or pick heroes, receive private
                d20 rumors, set your Order of March and Caller—then begin verbatim at <strong>START:</strong> before the
                Main Gate and launch your quest from <strong>Area 16: The Guild House</strong>.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">01. Module Preparation</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    3d6 rolls or B2 c#1–20 roster, d20 private rumors, marching ranks &amp; Caller.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">02. START: &rarr; Guild House</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Answer the gate guards, register with Corvus Blackwood, and take the Missing Merchant contract.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">03. Basic D&amp;D Combat</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Authentic attack tables, 2d6 morale, Sleep, Turn Undead, oil traps &amp; 1 gp = 1 XP leveling.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
              {hasProgress && (
                <button
                  type="button"
                  onClick={() => onUpdateGame((prev) => ({ ...prev, phase: 'PLAYING' }))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4" />
                  Continue Adventure
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  playGameSound('step', game.soundMuted);
                  onUpdateGame((prev) => ({ ...prev, phase: 'PREP', prepStep: 1 }));
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  hasProgress
                    ? 'text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'
                    : 'text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Start Module Preparation (4 Steps)
              </button>

              <button
                type="button"
                onClick={() => handleBeginAdventure(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Dices className="w-4 h-4" />
                Quick Start at START:
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="relative flex-1 min-h-[240px] bg-slate-100 dark:bg-slate-950 overflow-hidden">
              <img
                src="/assets/b2/art_owlbear.jpg"
                alt="Dungeon Module B2 original owlbear encounter illustration by Jim Roslof"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover dark:opacity-90"
              />
            </div>
            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Starting Base · Area 16 Guild House</span>
              <span className="font-mono tabular-nums">Levels 1–3 · Basic D&amp;D</span>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // === PHASE 2: PREPARATION WIZARD ===
  if (game.phase === 'PREP') {
    return (
      <StoryPrepWizard
        game={game}
        onUpdateGame={onUpdateGame}
        onBeginAdventure={() => handleBeginAdventure(false)}
      />
    );
  }

  // === VICTORY / DEFEAT SUMMARY ===
  if (game.phase === 'VICTORY' || game.phase === 'DEFEAT') {
    const isWin = game.phase === 'VICTORY';
    return (
      <section className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isWin ? 'Campaign Victory · Champions of the Borderlands' : 'Party Fallen · Borderlands Chronicle'}
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-3">
            {isWin && <Crown className="w-7 h-7 text-amber-500 shrink-0" />}
            {isWin ? 'The Keep Stands Secure!' : 'The Borderlands Claim Another Band'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {isWin
              ? 'With the Shrine of Evil Chaos shattered and the Guild Merchant returned safely to Corvus Blackwood, Castellan Lord-Commander Kaelen Valorian honors your heroes before the entire Keep.'
              : 'As Gary Gygax warned in Module B2, dead characters cannot be brought back to life here. Study your mapper notes, prepare a fresh band at the Guild House, and strike smarter next run!'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Caves Cleared</p>
            <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {cavesClearedCount} / 7
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Survivors</p>
            <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {livingParty.length} / {game.party.length}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Treasury</p>
            <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {game.gold} gp
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Guild Standing</p>
            <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-50">{game.guildStanding}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRestartGame}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>
          {isWin && (
            <button
              type="button"
              onClick={() => onUpdateGame((prev) => ({ ...prev, phase: 'PLAYING', currentNodeId: 'guild_house_hub' }))}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
            >
              Keep Exploring Sandbox
            </button>
          )}
        </div>
      </section>
    );
  }

  // === ACTIVE PLAY & COMBAT SHELL ===
  const hasSleepSpell = livingParty.some((c) => !c.isTraitor && c.spellsRemaining.includes('Sleep'));
  const hasHealSpell =
    livingParty.some((c) => !c.isTraitor && c.spellsRemaining.includes('Cure Light Wounds')) &&
    livingParty.some((c) => !c.isTraitor && c.hp < c.maxHp);
  const hasClericForUndead =
    livingParty.some((c) => !c.isTraitor && c.charClass === 'Cleric') &&
    Boolean(game.activeCombat?.enemies.some((e) => e.isUndead && e.hp > 0 && !e.turned));

  return (
    <div className="space-y-6">
      {/* Unobtrusive Top Adventure HUD Strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span className="font-semibold text-slate-900 dark:text-slate-50">{currentNode.code}</span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">{formattedDate}</span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
            Turns: {game.turnsElapsed}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
            {game.gold} gp
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
            Unbanked XP: {game.unbankedMonsterXp + game.unbankedTreasureXp}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="text-slate-600 dark:text-slate-300">
            Keep: <strong className="text-slate-900 dark:text-slate-100">{reputationLabel(game.keepReputation)}</strong>
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="text-slate-600 dark:text-slate-300">
            Guild: <strong className="text-slate-900 dark:text-slate-100">{game.guildStanding}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onUpdateGame((prev) => ({ ...prev, soundMuted: !prev.soundMuted }))}
            aria-label={game.soundMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 rounded-md transition-colors"
          >
            {game.soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {confirmRestart ? (
            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={handleRestartGame}
                className="px-2.5 py-1 font-medium text-white bg-red-600 hover:bg-red-700 rounded-md whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmRestart(false)}
                className="px-2 py-1 text-slate-600 dark:text-slate-300 hover:underline whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmRestart(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-md whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New Game
            </button>
          )}
        </div>
      </section>

      {/* Main 2-Column Interactive Story Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT STAGE: NARRATIVE OR TACTICAL COMBAT */}
        <div className="lg:col-span-7 space-y-6">
          {game.phase === 'COMBAT' && game.activeCombat ? (
            /* === TACTICAL BASIC D&D COMBAT PANEL === */
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-red-700 dark:text-red-400 font-medium">
                    <Swords className="w-4 h-4" />
                    <span>Melee Combat · Round {game.activeCombat.round} · 10-Second Rounds</span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                    {game.activeCombat.title}
                  </h2>
                </div>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  Living Heroes: {livingParty.length}
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {game.activeCombat.description}
              </p>

              {/* Enemies Status Grid */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Opposing Forces</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {game.activeCombat.enemies.map((enemy: ActiveEnemy) => {
                    const statusText =
                      enemy.hp <= 0
                        ? 'Defeated'
                        : enemy.asleep
                        ? 'Asleep'
                        : enemy.turned
                        ? 'Turned'
                        : enemy.fled
                        ? 'Fled'
                        : 'Active';
                    const pct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
                    return (
                      <div
                        key={enemy.id}
                        className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                          statusText === 'Active'
                            ? 'bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800'
                            : 'bg-slate-50/50 dark:bg-slate-950/30 border-slate-100 dark:border-slate-800/50 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {enemy.name}
                          </span>
                          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                            {statusText}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          <span>HP {enemy.hp}/{enemy.maxHp}</span>
                          <span>AC {enemy.ac} · HD {enemy.hd} · ML {enemy.morale}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-red-600 dark:bg-red-500 transition-all duration-200"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tactical Action Controls */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => resolveCombatAction('attack')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Swords className="w-4 h-4" />
                    Fight Melee Round
                  </button>

                  {hasSleepSpell && (
                    <button
                      type="button"
                      onClick={() => resolveCombatAction('sleep')}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      Cast Sleep (2d8 HD)
                    </button>
                  )}

                  {hasHealSpell && (
                    <button
                      type="button"
                      onClick={() => resolveCombatAction('heal')}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Heart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Cast Cure Light Wounds
                    </button>
                  )}

                  {hasClericForUndead && (
                    <button
                      type="button"
                      onClick={() => resolveCombatAction('turn_undead')}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      Turn Undead (2d6)
                    </button>
                  )}

                  {game.supplies.oilFlasks > 0 && (
                    <button
                      type="button"
                      onClick={() => resolveCombatAction('oil')}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Flame className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                      Throw Oil ({game.supplies.oilFlasks})
                    </button>
                  )}

                  {game.activeCombat.canParley && (
                    <button
                      type="button"
                      onClick={() => resolveCombatAction('parley')}
                      disabled={Boolean(game.activeCombat.bribeCostGp && game.gold < game.activeCombat.bribeCostGp)}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Dices className="w-4 h-4" />
                      {game.activeCombat.bribeCostGp ? `Bribe (${game.activeCombat.bribeCostGp} gp)` : 'Parley (2d6)'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => resolveCombatAction('retreat')}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Retreat
                  </button>
                </div>

                {/* Live Combat Roll Log */}
                <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 max-h-44 overflow-y-auto space-y-1.5 text-xs">
                  {game.activeCombat.combatLog.map((line, idx) => (
                    <p key={idx} className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </section>
          ) : (
            /* === INTERACTIVE STORY SCENE PANEL === */
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-7 space-y-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{currentNode.chapter}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{currentNode.code}</span>
                  {callerChar && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Caller: {callerChar.name}</span>
                    </>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
                  {currentNode.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 shrink-0" />
                  <span>{currentNode.compassNote}</span>
                </p>
              </div>

              {currentNode.readAloud && (
                <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-2">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Read-Aloud Passage · Dungeon Module B2
                  </p>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-line">
                    {currentNode.readAloud}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                {currentNode.speaker && (
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">{currentNode.speaker}</p>
                )}
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                  {currentNode.body}
                </p>
              </div>

              {currentNode.dmRuleNote && (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  {currentNode.dmRuleNote}
                </p>
              )}

              {/* Story Choices */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Choose Your Band&apos;s Action
                </p>
                <div className="space-y-2">
                  {currentNode.choices
                    .filter((ch) => {
                      if (ch.requireFlag && !game.flags[ch.requireFlag]) return false;
                      if (ch.hideIfFlag && game.flags[ch.hideIfFlag]) return false;
                      return true;
                    })
                    .map((choice) => {
                      const cantAfford = Boolean(choice.requireGold && game.gold < choice.requireGold);
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          disabled={cantAfford}
                          onClick={() => handleSelectChoice(choice)}
                          className="w-full text-left px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 hover:border-blue-300 dark:hover:border-blue-800 disabled:opacity-45 disabled:hover:bg-slate-50/70 transition-colors space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {choice.label}
                            </span>
                            {choice.requireGold && (
                              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                                {choice.requireGold} gp
                              </span>
                            )}
                          </div>
                          {choice.hint && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {cantAfford ? `Requires ${choice.requireGold} gp (you have ${game.gold} gp).` : choice.hint}
                            </p>
                          )}
                        </button>
                      );
                    })}
                </div>
              </div>
            </section>
          )}

          {/* LIVE ADVENTURE CHRONICLE */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Adventure Chronicle</h3>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {game.journal.length} entries
              </span>
            </div>
            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 pr-1">
              {game.journal.length === 0 ? (
                <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
                  Your decisions, dice rolls, rumors, and battle outcomes will be recorded here.
                </p>
              ) : (
                game.journal.map((entry) => (
                  <div key={entry.id} className="py-2.5 space-y-0.5 text-xs">
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                      <span className="font-mono tabular-nums">Turn {entry.turn}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.location}</span>
                      {entry.speaker && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-600 dark:text-slate-300">{entry.speaker}</span>
                        </>
                      )}
                    </div>
                    <p
                      className={`leading-relaxed ${
                        entry.kind === 'warning'
                          ? 'text-red-700 dark:text-red-400 font-medium'
                          : entry.kind === 'reward'
                          ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {entry.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* RIGHT PANEL: CONTEXTUAL MAP, PARTY ROSTER, SUPPLIES, RUMORS/MAPPER */}
        <aside className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="p-2 border-b border-slate-200 dark:border-slate-800 grid grid-cols-4 gap-1 bg-slate-50 dark:bg-slate-950/60">
            {[
              { id: 'map', label: 'Map', icon: Map },
              { id: 'party', label: 'Party', icon: Users },
              { id: 'supplies', label: 'Gear', icon: Backpack },
              { id: 'clues', label: 'Clues', icon: ScrollText },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = rightTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRightTab(tab.id as typeof rightTab)}
                  className={`flex items-center justify-center gap-1.5 px-2 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-5">
            {/* TAB 1: CONTEXTUAL B2 MAP */}
            {rightTab === 'map' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{activeMap.label}</span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{activeMap.scale}</span>
                </div>

                <div className="relative bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                  <img
                    src={activeMap.url}
                    alt={activeMap.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain max-h-[420px]"
                  />
                  {currentNode.mapPin && (
                    <div
                      style={{ left: `${currentNode.mapPin.x}%`, top: `${currentNode.mapPin.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                    >
                      <div className="w-5 h-5 rounded-full bg-blue-700 text-white border-2 border-white shadow-md flex items-center justify-center text-[9px] font-bold">
                        ★
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Mapper: {mapperChar?.name || 'Unassigned'}</span>
                  {onOpenAtlasMap && (
                    <button
                      type="button"
                      onClick={() => onOpenAtlasMap(currentNode.mapId)}
                      className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
                    >
                      Open Full Zoom Atlas &rarr;
                    </button>
                  )}
                </div>

                {/* Party Mapper Charted Areas */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Mapper&apos;s Compass Log ({game.mappedRooms.length} sites)
                  </p>
                  <div className="max-h-40 overflow-y-auto space-y-1.5 text-xs">
                    {game.mappedRooms.map((m) => (
                      <div key={m.id} className="flex items-start justify-between gap-2 text-slate-600 dark:text-slate-300">
                        <span className="truncate">
                          <span className="font-mono text-slate-900 dark:text-slate-100">{m.code}</span> · {m.name}
                        </span>
                        {m.cleared && (
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium shrink-0">Cleared</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: PARTY & MARCHING ORDER */}
            {rightTab === 'party' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{livingParty.length} living of {game.party.length}</span>
                  <span>Healing Potions: {game.supplies.healingPotions}</span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {game.party.map((char) => (
                    <div key={char.id} className={`py-2.5 space-y-1 text-xs ${!char.alive ? 'opacity-45' : ''}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {char.name}
                          {!char.alive && ' (Fallen)'}
                        </span>
                        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          HP {char.hp}/{char.maxHp} · AC {char.ac}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          {char.charClass} L{char.level} · {char.marchingRank} Rank
                          {char.isCaller ? ' · Caller' : ''}
                          {char.isMapper ? ' · Mapper' : ''}
                          {char.role === 'Retainer' ? ' · Retainer' : ''}
                        </span>
                        <span className="font-mono tabular-nums">{char.xp} XP</span>
                      </div>
                      {char.spellsRemaining.length > 0 && char.alive && (
                        <p className="text-[11px] text-blue-700 dark:text-blue-400">
                          Prepared: {char.spellsRemaining.join(', ')}
                        </p>
                      )}
                      {char.alive && char.hp < char.maxHp && game.supplies.healingPotions > 0 && (
                        <button
                          type="button"
                          onClick={() => handleUseHealingPotion(char.id)}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                        >
                          <Heart className="w-3 h-3" />
                          Drink Healing Potion (+1d6+1 hp)
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: SUPPLIES & TREASURE */}
            {rightTab === 'supplies' && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <p className="text-slate-500 dark:text-slate-400">Treasury</p>
                    <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {game.gold} gp
                    </p>
                  </div>
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <p className="text-slate-500 dark:text-slate-400">Oil Flasks</p>
                    <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {game.supplies.oilFlasks}
                    </p>
                  </div>
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <p className="text-slate-500 dark:text-slate-400">Torches / Rations</p>
                    <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {game.supplies.torches} / {game.supplies.rations}
                    </p>
                  </div>
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <p className="text-slate-500 dark:text-slate-400">Healing Potions</p>
                    <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {game.supplies.healingPotions}
                    </p>
                  </div>
                </div>

                <div className="space-y-1 text-slate-600 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">Dungeon Tools</p>
                  <p>
                    {game.supplies.hasTenFootPole ? '10\' Wooden Pole' : 'No 10\' Pole'} ·{' '}
                    {game.supplies.hasRope50 ? '50\' Rope' : 'No Rope'} · {game.supplies.ironSpikes} Iron Spikes
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Magic Items ({game.supplies.magicItems.length})
                  </p>
                  {game.supplies.magicItems.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400">None acquired yet.</p>
                  ) : (
                    <ul className="space-y-1 text-blue-700 dark:text-blue-400">
                      {game.supplies.magicItems.map((item, i) => (
                        <li key={i}>• {item}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Unsold Dungeon Loot ({game.supplies.lootItems.length})
                  </p>
                  {game.supplies.lootItems.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400">
                      Sell gems to Master Darion (7a) and furs/tapestries to Trader Korwin (10).
                    </p>
                  ) : (
                    <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                      {game.supplies.lootItems.map((loot) => (
                        <li key={loot.id} className="flex justify-between gap-2">
                          <span className="truncate">{loot.name}</span>
                          <span className="font-mono tabular-nums shrink-0">{loot.valueGp} gp</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: SHARED RUMORS & QUEST GOALS */}
            {rightTab === 'clues' && (
              <div className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">Active Guild &amp; Keep Quests</p>
                  <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                    <li>
                      • Register at Area 16: Guild House —{' '}
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {game.flags.accepted_guild_contract ? 'Done' : 'In Progress'}
                      </span>
                    </li>
                    <li>
                      • Rescue Missing Guild Merchant (Hobgoblin Room 24) —{' '}
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {game.flags.claimed_guild_reward
                          ? 'Reward Claimed!'
                          : game.flags.rescued_merchant
                          ? 'Rescued! Return to Corvus'
                          : 'Active'}
                      </span>
                    </li>
                    <li>
                      • Earn Invitation to Castellan&apos;s Feast (Area 27) —{' '}
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {game.flags.attended_castellan_feast ? 'Honored Guest' : 'Locked'}
                      </span>
                    </li>
                    <li>
                      • Break the Shrine of Evil Chaos (Area K) —{' '}
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {game.flags.cleared_cave_k ? 'Victory!' : `${cavesClearedCount}/7 Complexes Cleared`}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Known Rumors ({game.discoveredRumorIds.length} / 20 — beware false tales!)
                  </p>
                  {game.discoveredRumorIds.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400">
                      Visit The Boar &amp; Flagon Tavern (#15) and buy Oz a flagon of Honey Mead!
                    </p>
                  ) : (
                    <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {game.discoveredRumorIds.map((id) => {
                        const r = B2_RUMORS.find((item) => item.id === id);
                        if (!r) return null;
                        return (
                          <li key={id} className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            <span className="font-mono text-slate-400 mr-1.5">#{r.id}</span>“{r.text}”
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
