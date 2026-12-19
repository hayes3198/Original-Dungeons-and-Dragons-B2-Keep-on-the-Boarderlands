import { LocationArea } from '../types';

export const B2_CAVE_LOCATIONS: LocationArea[] = [
  {
    id: 'cave-A',
    code: 'A',
    name: 'Kobold Lair',
    region: 'caves',
    zoneLabel: 'Lower Ravine · North',
    dangerLevel: 'Low',
    description:
      'Lowest cave mouth on the northern ravine wall—the safest starting point for 1st-level adventurers. 2-in-6 chance 8 kobolds ambush from the trees above the mouth (AC 7, HD 1/2, hp 3, D 1-4, d8 sp each). Kobolds hope to be forgotten by larger tribes and flee from flaming oil.',
    trapsOrSecrets:
      'Pit Trap 30\' inside entrance: 3-in-6 chance front rank falls unless probing (1-in-6 second rank if close behind). 10\' deep (1d6 dmg); lid snaps shut, noise alerts Rooms 1 & 2. Crossing planks stored in Room 1.',
    dmNotes:
      'Kobold losses are not replaced, though wounded heal. If attackers use flaming oil, kobolds retreat and later use any captured oil flasks themselves.',
    mapId: 'map-caves',
    pin: { x: 57.8, y: 39.3 },
    subRooms: [
      {
        id: 'room-1',
        code: '1',
        name: 'Guard Room',
        summary: '6 kobold guards with spears (throw first round if initiative won) and crossing planks for the entry pit. One runs to warn Rooms 4 & 6.',
        creatures: [
          { name: 'Kobold Guards', count: 6, ac: 7, hdOrLevel: 'HD 1/2', hp: 3, attacks: '1 (Spear)', damage: '1-4', movement: "40'", save: 'NM', morale: 6, xpEach: 5, notes: 'd6 sp each.' },
        ],
        treasure: 'd6 sp per guard.',
      },
      {
        id: 'room-2',
        code: '2',
        name: 'Giant Rats Refuse Pit',
        summary: 'Garbage chamber housing 18 giant rat pets that rush out at the sound of the pit trap or combat. Led by huge rat #18 at the rear.',
        creatures: [
          { name: 'Giant Rats', count: 17, ac: 7, hdOrLevel: 'HD 1/2', hp: 2, attacks: '1 (Bite + 5% disease)', damage: '1-3', movement: "40'", save: 'F1', morale: 8, xpEach: 5 },
          { name: 'Giant Rat Leader (#18)', count: 1, ac: 5, hdOrLevel: 'HD 1-1', hp: 4, attacks: '2', damage: '2-4 / 2-4', movement: "40'", save: 'F1', morale: 8, xpEach: 10, notes: 'Wears silver chain (50 gp) with 5 small gems (50 gp ea; 400 gp jewelry total).' },
        ],
        treasure: 'Silver chain with 5 gems on Rat #18 (400 gp total).',
      },
      {
        id: 'room-3',
        code: '3',
        name: 'Food Storage Room',
        summary: 'Locked door (key on Chieftain in Room 5). Sacks and barrels of dried meat, grain, vegetables, grim human remains, and vinegary wine.',
        treasure: 'Nothing of value.',
      },
      {
        id: 'room-4',
        code: '4',
        name: 'Heavy Guard Post',
        summary: '3 very large kobold guards in chain mail firing bows around the corner (-2 to hit them with missiles). Carry hand axes.',
        creatures: [
          { name: 'Large Kobold Guards', count: 3, ac: 5, hdOrLevel: 'HD 1+1', hp: 5, attacks: '1 (Bow / Hand Axe)', damage: '1-6', movement: "40'", save: 'NM', morale: 6, xpEach: 15, notes: '2d6 gp each.' },
        ],
        treasure: '2d6 gp per guard.',
      },
      {
        id: 'room-5',
        code: '5',
        name: "Kobold Chieftain's Room",
        summary: 'Battered furniture and cloth heaps sheltering the huge battle-axe wielding Chieftain and 5 fierce female guards.',
        creatures: [
          { name: 'Kobold Chieftain', count: 1, ac: 5, hdOrLevel: 'HD 2', hp: 8, attacks: '1 (Battle Axe)', damage: '2-8 (2d4)', movement: "40'", save: 'F1', morale: 8, xpEach: 20, notes: 'Key to Room 3; gold chain & gem worth 1,200 gp.' },
          { name: 'Chieftain Female Guards', count: 5, ac: 7, hdOrLevel: 'HD 1/2', hp: 2, attacks: '1', damage: '1-3', movement: "40'", save: 'NM', morale: 8, xpEach: 5, notes: 'd6 gp each.' },
        ],
        treasure: '1,200 gp gem & gold chain; 50 gp sewn in wall blanket hem; locked chest with 203 cp, 61 sp, 22 ep; d6 gp per female.',
      },
      {
        id: 'room-6',
        code: '6',
        name: 'Kobold Common Chamber',
        summary: 'Main tribal quarters: 17 males, 23 females, and 8 non-combatant young amidst rags and clutter.',
        creatures: [
          { name: 'Kobold Males', count: 17, ac: 7, hdOrLevel: 'HD 1/2', hp: 3, attacks: '1', damage: '1-4', movement: "40'", save: 'NM', morale: 6, xpEach: 5, notes: 'd6 sp each.' },
          { name: 'Kobold Females', count: 23, ac: 7, hdOrLevel: 'HD 1/2', hp: 2, attacks: '1', damage: '1-3', movement: "40'", save: 'NM', morale: 6, xpEach: 5, notes: 'd4 sp each.' },
        ],
        treasure: 'Hidden piece of fine silk worth 150 gp amidst cloth clutter (must search to find).',
      },
    ],
  },
  {
    id: 'cave-B',
    code: 'B',
    name: 'Orc Lair (North Tribe)',
    region: 'caves',
    zoneLabel: 'Lower Ravine · Northeast',
    dangerLevel: 'Moderate',
    description:
      'North wall 30\' inside is checkered with niches displaying decaying human, elf, and dwarf heads—plus one live orc sentry at peephole (g) camouflaged against gray canvas who ducks down, swaps in a goblin head, and alerts Rooms 7 & 8.',
    dmNotes:
      'After an initial attack, 4 orcs from Room 10 move to Room 9 with crossbows to ambush. If the Leader (12) dies, survivors flee to rival Orc Tribe C taking everything.',
    mapId: 'map-caves',
    pin: { x: 74.8, y: 25.6 },
    subRooms: [
      {
        id: 'room-7',
        code: '7',
        name: 'East Guard Room (& Peephole g)',
        summary: 'Watcher (g) plus 4 spear-armed orc guards (throw 1 spear, melee with second) ready to raise alarm.',
        creatures: [
          { name: 'Orc Watcher & Guards', count: 5, ac: 7, hdOrLevel: 'HD 1', hp: 5, attacks: '1 (Spear)', damage: '1-6', movement: "40'", save: 'F1', morale: 8, xpEach: 10, notes: 'd8 ep each.' },
        ],
        treasure: 'd8 ep per guard.',
      },
      {
        id: 'room-8',
        code: '8',
        name: 'Flanking Guard Room',
        summary: '4 orc guards alerted by Watcher (g) who rush west and south to flank intruders attacking Areas 7 or 9.',
        creatures: [
          { name: 'Flanking Orc Guards', count: 4, ac: 7, hdOrLevel: 'HD 1', hp: 5, attacks: '1 (Spear)', damage: '1-6', movement: "40'", save: 'F1', morale: 8, xpEach: 10, notes: 'd8 ep each.' },
        ],
        treasure: 'd8 ep per guard.',
      },
      {
        id: 'room-9',
        code: '9',
        name: 'Banquet Hall',
        summary: '30\'×50\' hall with south fireplace (charcoal embers), tables, benches, and chieftain chair at north end. Initially empty.',
      },
      {
        id: 'room-10',
        code: '10',
        name: 'Orc Common Room',
        summary: '12 male orcs, 18 non-combatant females, and 9 young in sparse quarters.',
        creatures: [
          { name: 'Orc Males', count: 12, ac: 7, hdOrLevel: 'HD 1', hp: 4, attacks: '1', damage: '1-6', movement: "40'", save: 'F1', morale: 8, xpEach: 10, notes: '2d6 sp each.' },
        ],
        treasure: '2d6 sp per male orc.',
      },
      {
        id: 'room-11',
        code: '11',
        name: 'Locked Storage Chamber',
        summary: 'Locked provisions storehouse containing quality weapons and a forgotten crossbow crate.',
        treasure: '3 shields, 17 spears, 2 battle axes; crossbow & 60 bolts in northeast crate.',
      },
      {
        id: 'room-12',
        code: '12',
        name: "Orc Leader's Room (& Alcove 1)",
        summary: 'Carpeted, tapestry-draped chamber of the mighty Orc Leader and two fighting mates. South tapestry hides a hard-to-open secret door to Room 13; west tapestry hides Treasure Alcove 1.',
        creatures: [
          { name: 'Orc Leader (Tribe B)', count: 1, ac: 4, hdOrLevel: 'HD 4', hp: 15, attacks: '1 (Mace +2 dmg)', damage: '3-8', movement: "40'", save: 'F4', morale: 10, xpEach: 75, notes: 'Chain mail, Shield +1, 31 gp, 700 gp gem ring.' },
          { name: 'Leader Female Mates', count: 2, ac: 7, hdOrLevel: 'HD 1', hp: 3, attacks: '1', damage: '1-6', movement: "40'", save: 'F1', morale: 8, xpEach: 10, notes: '2d6 gp each.' },
        ],
        treasure:
          'Leader: Shield +1, 31 gp, 700 gp ring. Alcove 1: 2 suits chain mail (man & dwarf), 4 swords, locked iron chest (205 cp, 286 sp, 81 gp, 13 pp), hidden wall niche with Potion of Healing & 6-die Fireball scroll.',
        trapsOrSecrets: 'Secret door south requires rolling 1 on d6 twice consecutively (or two characters rolling 1 simultaneously).',
      },
    ],
  },
  {
    id: 'cave-C',
    code: 'C',
    name: 'Orc Lair (Central Tribe)',
    region: 'caves',
    zoneLabel: 'Lower Ravine · North Central',
    dangerLevel: 'Moderate',
    description:
      'Rival orc tribe guarding Rooms 13–16. Instead of a sentry, nearly invisible trip strings stretch across the tunnel 11\' inside, dropping a weighted 10\'×18\' tarred-rope net (traps victims 1–4 rounds) with metal noisemakers that summon Room 14 in 1 round and Room 15 in 3 rounds.',
    trapsOrSecrets: 'Trip strings spotted only on careful inspection (1-in-6 per observer).',
    dmNotes: 'If this leader dies, survivors flee to Tribe B if possible, else abandon the ravine entirely.',
    mapId: 'map-caves',
    pin: { x: 48.2, y: 23.0 },
    subRooms: [
      {
        id: 'room-13',
        code: '13',
        name: 'Forgotten Meeting Room',
        summary: 'Secret parley chamber known only to the two orc leaders. Table, 2 chairs, weapon chest, and an old bucket of black stagnant water hiding treasure and giant centipedes.',
        creatures: [
          { name: 'Giant Centipedes', count: 2, ac: 9, hdOrLevel: 'HD 1/2', hp: 2, attacks: '1 (Poison/Illness)', damage: 'Illness', movement: "20'", save: 'NM', morale: 7, xpEach: 5 },
        ],
        treasure: 'Chest: bow, 20 arrows, 2 swords, 2 daggers; 2 shields on wall. Beneath bucket: 2 pouches each holding a 50 gp gem, 10 gp, and 20 sp.',
      },
      {
        id: 'room-14',
        code: '14',
        name: 'Common Chamber',
        summary: '9 male orcs with shields & swords, 8 non-combatant females, and 3 young. Rush to entrance in 1 round when net falls.',
        creatures: [
          { name: 'Orc Warriors', count: 9, ac: 6, hdOrLevel: 'HD 1', hp: 3, attacks: '1 (Sword)', damage: '1-6', movement: "40'", save: 'F1', morale: 8, xpEach: 10, notes: 'd20 sp each.' },
        ],
        treasure: 'd20 sp per male; d4 cp per female.',
      },
      {
        id: 'room-15',
        code: '15',
        name: 'Common Hall',
        summary: 'Cooking and meeting hall with 6 male orcs (2 with crossbows) and 4 non-combatant females. Arrive at entrance in 3 rounds.',
        creatures: [
          { name: 'Orc Warriors & Crossbowmen', count: 6, ac: 7, hdOrLevel: 'HD 1', hp: 3, attacks: '1 or 1/2', damage: '1-6', movement: "40'", save: 'F1', morale: 8, xpEach: 10, notes: 'd20 sp each.' },
        ],
        treasure: 'd20 sp per male; d4 cp per female.',
      },
      {
        id: 'room-16',
        code: '16',
        name: "Leader's Room (& Guard Post g)",
        summary: 'Alert guard (g, cannot be surprised) stands behind barrels (one holds 55 gp fine wine). East chamber holds the plate-clad Orc Leader and his fighting mate.',
        creatures: [
          { name: 'Orc Door Guard (g)', count: 1, ac: 5, hdOrLevel: 'HD 1+1', hp: 6, attacks: '1', damage: '1-6', movement: "40'", save: 'F1', morale: 8, xpEach: 15, notes: 'Chain mail; 2d6 sp, d4 gp.' },
          { name: 'Orc Leader (Tribe C)', count: 1, ac: 2, hdOrLevel: 'HD 3', hp: 16, attacks: '1 (Sword + throws Hand Axe +1 same round)', damage: '1-6', movement: "40'", save: 'F3', morale: 10, xpEach: 50, notes: 'Plate & shield, Hand Axe +1, 160 gp silver/gold belt, 100 gp pommel gem.' },
          { name: 'Orc Leader Mate', count: 1, ac: 7, hdOrLevel: 'HD 1', hp: 5, attacks: '1', damage: '1-6', movement: "40'", save: 'F1', morale: 10, xpEach: 10, notes: '100 gp ivory bracelet.' },
        ],
        treasure:
          '55 gp wine barrel; Hand Axe +1; 160 gp belt; 100 gp pommel gem; 8 gp, 17 ep, 5 sp; 100 gp ivory bracelet; sack with 50 pp tied with a Rope of Climbing; tarnished silver-chased copper bowl (worth 50 gp if inspected).',
      },
    ],
  },
  {
    id: 'cave-D',
    code: 'D',
    name: 'Goblin Lair',
    region: 'caves',
    zoneLabel: 'Lower Ravine · Southeast',
    dangerLevel: 'Moderate',
    description:
      'Busy worked-stone tunnels. Every 30\' traveled, 3-in-6 chance of encountering 6 Wandering Goblins (AC 6, HD 1-1, hp 3, D 1-6, d6 sp each) who shout "BREE-YARK!" (an alarm—NOT "we surrender" as Rumor #10 falsely claims!). Connected by secret doors to the Ogre (E) and Hobgoblins (F).',
    dmNotes:
      'Defeated goblins flee east from Room 17 to Hobgoblin Area 23 to join forces. Remember: "Bree-Yark!" triggers Room 18 guards to pay the Ogre 250 gp to attack intruders!',
    mapId: 'map-caves',
    pin: { x: 71.4, y: 68.0 },
    subRooms: [
      {
        id: 'room-17',
        code: '17',
        name: 'East Guard Chamber',
        summary: '6 goblin guards watching both passages (including hobgoblins to the south). Barrel of 60 spears, table, benches, water keg.',
        creatures: [
          { name: 'Goblin Guards', count: 6, ac: 6, hdOrLevel: 'HD 1-1', hp: 3, attacks: '1 (Spear)', damage: '1-6', movement: "20'", save: 'NM', morale: 7, xpEach: 5, notes: 'd4×10 cp, d4 sp each.' },
        ],
        treasure: 'd4×10 cp, d4 sp each.',
      },
      {
        id: 'room-18',
        code: '18',
        name: 'West Guard Chamber (Ogre Bribe)',
        summary: '6 goblin guards near a secret door to the Ogre Cave (Area 22). On hearing "BREE-YARK!", 2 guards grab a 250 gp sack from the water barrel and toss it through the secret door to hire the Ogre immediately.',
        creatures: [
          { name: 'Goblin Guards', count: 6, ac: 6, hdOrLevel: 'HD 1-1', hp: 3, attacks: '1 (Spear)', damage: '1-6', movement: "20'", save: 'NM', morale: 7, xpEach: 5 },
        ],
        treasure: 'Sack of 250 gp hidden in corner water barrel by secret door; d4×10 cp & d4 sp per guard.',
      },
      {
        id: 'room-19',
        code: '19',
        name: 'Goblin Common Room',
        summary: 'Cluttered hall with 10 male goblins (+6 wandering males if not yet met), 14 non-combatant females, and 6 young.',
        creatures: [
          { name: 'Goblin Males', count: 10, ac: 6, hdOrLevel: 'HD 1-1', hp: 3, attacks: '1', damage: '1-6', movement: "20'", save: 'NM', morale: 7, xpEach: 5, notes: 'd6 sp each (females carry 2d6 cp each).' },
        ],
        treasure: 'd6 sp per male; 2d6 cp per female.',
      },
      {
        id: 'room-20',
        code: '20',
        name: "Goblin Chieftain's Room",
        summary: 'Goblin-scaled good furniture housing the Chieftain, 3 bodyguards, and females (2 fight if hard-pressed). Bows hang on the wall.',
        creatures: [
          { name: 'Goblin Chieftain', count: 1, ac: 4, hdOrLevel: 'HD 3', hp: 11, attacks: '1', damage: '2-7', movement: "20'", save: 'F2', morale: 9, xpEach: 35, notes: 'Chain & shield; 18 gp, 2 pp.' },
          { name: 'Goblin Bodyguards', count: 3, ac: 6, hdOrLevel: 'HD 1+1', hp: 7, attacks: '1', damage: '1-6', movement: "20'", save: 'NM', morale: 9, xpEach: 15, notes: '8 ep, d6 sp each.' },
          { name: 'Fighting Female Goblins', count: 2, ac: 7, hdOrLevel: 'HD 1-1', hp: 2, attacks: '1', damage: '1-6', movement: "20'", save: 'NM', morale: 9, xpEach: 5 },
        ],
        treasure: '90 gp silver cup under bed; secret drawer under bench holds 900 gp gold-and-silver tapestry; pewter bowl with 273 sp, 321 cp.',
      },
      {
        id: 'room-21',
        code: '21',
        name: 'Goblin Storage Chamber',
        summary: '4 crossbow-armed goblin guards at post (g) watch heaps of looted provisions. Hobgoblins sneak in via a secret door to pilfer food—if party lingers >1 turn, 4 hobgoblins enter!',
        creatures: [
          { name: 'Goblin Guards (g)', count: 4, ac: 7, hdOrLevel: 'HD 1-1', hp: 4, attacks: '1 (Crossbow / Sword)', damage: '1-6', movement: "20'", save: 'NM', morale: 7, xpEach: 5 },
          { name: 'Hobgoblin Pilferers (after 1 turn)', count: 4, ac: 6, hdOrLevel: 'HD 1+1', hp: 6, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 9, xpEach: 15, notes: 'd4 gp each.' },
        ],
        treasure: 'd4 gp per hobgoblin; bulk trade goods.',
      },
    ],
  },
  {
    id: 'cave-E',
    code: 'E',
    name: 'Ogre Cave',
    region: 'caves',
    zoneLabel: 'Lower Ravine · South Central',
    dangerLevel: 'High',
    description:
      'Strong sour stench fills this cave; a giant bearskin heaped over leaves looks like a sleeping bear in the southwest corner. A mercenary Ogre clad in thick bearskin sits east upon his giant leather loot bag. He accepts bribes (90% chance to take higher bid than goblins\' 250 gp, or 20+ gp once to let explorers pass unmolested).',
    mapId: 'map-caves',
    pin: { x: 61.3, y: 63.8 },
    subRooms: [
      {
        id: 'room-22',
        code: '22',
        name: "The Ogre's Lair",
        summary: 'Single large cavern with secret door north to Goblin Room 18. Ogre sits on a huge leather bag containing 7 sacks of loot.',
        creatures: [
          { name: 'Mercenary Ogre', count: 1, ac: 4, hdOrLevel: 'HD 4+1', hp: 25, attacks: '1 (Great Club)', damage: '3-12 (1d10+2)', movement: "30'", save: 'F4', morale: 10, xpEach: 125, notes: 'Thick hide + bearskin. Mercenary for goblins/orcs/gnolls; can be bribed once.' },
        ],
        treasure:
          '7 Sacks: #1 287 sp; #2 hard cheese; #3 182 cp + 91 ep; #4 289 gp; #5 80 gp brandy keg; #6 303 cp; #7 241 counterfeit gold-washed lead coins (1 cp ea). Hidden under southern bone pile: 6 Arrows +1, Potion of Invisibility, Cleric Scroll (Cure Light Wounds, Hold Person).',
      },
    ],
  },
  {
    id: 'cave-F',
    code: 'F',
    name: 'Hobgoblin Lair',
    region: 'caves',
    zoneLabel: 'Mid Ravine · South (50 ft)',
    dangerLevel: 'High',
    description:
      'Stout barred oaken door lined with skulls bearing common runes: "Come in — we\'d like to have you for dinner!" Careful search (1-in-6 per viewer) spots a hidden slide-bar mechanism. Forcing takes three 1s on d6 (alerts Room 26); Knock grants 2 rounds before guards arrive.',
    dmNotes:
      'Well-organized and fierce. If the Chief (30) dies, surviving hobgoblins retreat to reinforce the goblins at Area D.',
    mapId: 'map-caves',
    pin: { x: 49.5, y: 72.8 },
    subRooms: [
      {
        id: 'room-23',
        code: '23',
        name: 'East Common Room',
        summary: '5 battle-ready males watching the eastern door toward the Goblin Lair, plus 8 fighting females and 3 young.',
        creatures: [
          { name: 'Hobgoblin Males', count: 5, ac: 6, hdOrLevel: 'HD 1+1', hp: 5, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 8, xpEach: 15, notes: 'd4×10 sp each.' },
          { name: 'Hobgoblin Females', count: 8, ac: 7, hdOrLevel: 'HD 1', hp: 4, attacks: '1', damage: '1-6', movement: "30'", save: 'F1', morale: 7, xpEach: 10, notes: '2d6 sp each.' },
        ],
        treasure: 'd4×10 sp per male; 2d6 sp per female.',
      },
      {
        id: 'room-24',
        code: '24',
        name: 'Torture Chamber & Prisoner Pen',
        summary: '2 huge hobgoblin jailers (one with a 15\' stunning whip) guard 6 chained prisoners (keys on southwest wall): #1 Guild Merchant (100 gp reward + honorary Guild status + 1 yr fee exemption), #2 Orc (fights goblins then escapes to B), #3 & #6 Men-at-Arms (serve 1 yr for board if armed), #4 Merchant\'s Wife (rewards Dagger +1 at Keep), #5 Crazy Gnoll (attacks rescuers!).',
        creatures: [
          { name: 'Huge Hobgoblin Jailers', count: 2, ac: 5, hdOrLevel: 'HD 2+1', hp: 9, hpNote: '10, 8', attacks: '1 (Sword / 15\' Whip stuns 1-2 rds)', damage: '1-8', movement: "30'", save: 'F2', morale: 9, xpEach: 25, notes: 'Chain mail; d6 cp/sp/ep each; larger wears 135 gp silver armlet.' },
          { name: 'Crazy Gnoll Prisoner (#5)', count: 1, ac: 9, hdOrLevel: 'HD 2', hp: 9, attacks: '1', damage: '1-6', movement: "30'", save: 'F2', morale: 8, xpEach: 20, notes: 'Attacks rescuers if freed!' },
        ],
        treasure: '135 gp silver armlet; Guild Merchant reward (100 gp + Guild honors); Merchant\'s Wife reward (Dagger +1 at Keep).',
      },
      {
        id: 'room-25',
        code: '25',
        name: 'Feast Hall (Common Chamber)',
        summary: 'Tables laid for tonight\'s prisoner banquet: 4 males, 5 females, 9 young.',
        creatures: [
          { name: 'Hobgoblin Males', count: 4, ac: 6, hdOrLevel: 'HD 1+1', hp: 5, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 8, xpEach: 15, notes: 'd4 gp each.' },
          { name: 'Hobgoblin Females', count: 5, ac: 7, hdOrLevel: 'HD 1', hp: 4, attacks: '1', damage: '1-6', movement: "30'", save: 'F1', morale: 7, xpEach: 10, notes: '2d6 sp each.' },
        ],
        treasure: 'Pewter dish set worth 25 gp on head table; coins on bodies.',
      },
      {
        id: 'room-26',
        code: '26',
        name: 'Entry Guard Room',
        summary: '6 hobgoblins (3 with crossbows, fire once then switch to maces). Five rush the entry in 2 rounds while one alerts Room 27.',
        creatures: [
          { name: 'Hobgoblin Guards', count: 6, ac: 6, hdOrLevel: 'HD 1+1', hp: 6, attacks: '1 or 1/2', damage: '1-6', movement: "30'", save: 'F1', morale: 8, xpEach: 15, notes: 'AC 7 while firing crossbows; d4 gp/sp/cp each.' },
        ],
        treasure: 'd4 each gp, sp, cp per guard.',
      },
      {
        id: 'room-27',
        code: '27',
        name: 'Hobgoblin Armory',
        summary: '3 chain-clad guards; if warned, 2 ambush the door while 1 slips through secret door to Room 31 to alert Chief.',
        creatures: [
          { name: 'Armory Guards', count: 3, ac: 5, hdOrLevel: 'HD 1+1', hp: 6, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 8, xpEach: 15, notes: '2d4 sp & ep each.' },
        ],
        treasure:
          '2 suits plate (man & dwarf), 5 chain (3 man, 2 elf), 7 leather, 11 shields, 6 daggers, 1 battle axe, 4 maces, 3 swords, 2 short bows, 1 longbow, 13 crossbows, 220 arrows (14 silver-headed), 180 bolts, 51 spears, 19 pole arms, 42 helmets.',
      },
      {
        id: 'room-28',
        code: '28',
        name: 'Stolen Goods Storeroom',
        summary: 'Holds supplies pilfered from the goblins via secret door. 1 guard on duty (+4 raiding hobgoblins if not met in Room 21).',
        creatures: [
          { name: 'Storeroom Guard', count: 1, ac: 6, hdOrLevel: 'HD 1+1', hp: 5, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 8, xpEach: 15, notes: '2d8 ep.' },
        ],
        treasure: '2d8 ep (plus 4×d4 gp if looting party is present).',
      },
      {
        id: 'room-29',
        code: '29',
        name: 'Inner Guard Room',
        summary: '2 crossbow hobgoblins and 2 fighting females who alert Areas 30 & 31 before joining battle.',
        creatures: [
          { name: 'Crossbow Guards', count: 2, ac: 7, hdOrLevel: 'HD 1+1', hp: 5, attacks: '1 or 1/2', damage: '1-6', movement: "30'", save: 'F1', morale: 8, xpEach: 15, notes: '2d6 sp & cp each.' },
          { name: 'Female Guards', count: 2, ac: 7, hdOrLevel: 'HD 1', hp: 4, attacks: '1', damage: '1-6', movement: "30'", save: 'F1', morale: 7, xpEach: 10 },
        ],
      },
      {
        id: 'room-30',
        code: '30',
        name: "Hobgoblin Chief's Quarters",
        summary: 'Huge plate-armored Hobgoblin Chief with 4 fierce female bodyguards equal to males.',
        creatures: [
          { name: 'Hobgoblin Chief', count: 1, ac: 2, hdOrLevel: 'HD 5', hp: 22, attacks: '1', damage: '3-10', movement: "30'", save: 'F5', morale: 10, xpEach: 175, notes: 'Plate & shield; 5 pp, 31 gp; 600 gp silver & gem belt.' },
          { name: 'Chief Female Guards', count: 4, ac: 6, hdOrLevel: 'HD 1+1', hp: 6, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 10, xpEach: 15, notes: '2d6 gp each.' },
        ],
        treasure:
          '600 gp belt; 5 pp, 31 gp. False bottom in skin-filled iron box holds 25 pp, 200 gp, 115 ep, 400 sp, 100 gp gem, and Potion of Poison. Concealed in fireplace kindling: Wand of Paralyzation (7 charges).',
      },
      {
        id: 'room-31',
        code: '31',
        name: 'Secret Passage Guard Room',
        summary: '4 alert chain-mailed hobgoblins relaying warnings between Areas 27, 29, and 30.',
        creatures: [
          { name: 'Chain-Mailed Guards', count: 4, ac: 5, hdOrLevel: 'HD 1+1', hp: 5, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 8, xpEach: 15, notes: '2d6 ep, sp, cp each.' },
        ],
      },
    ],
  },
  {
    id: 'cave-G',
    code: 'G',
    name: 'Shunned Cavern',
    region: 'caves',
    zoneLabel: 'Western Ravine Floor',
    dangerLevel: 'Deadly',
    description:
      'Avoided even by the ogre and every humanoid tribe! A nauseating stench of rotting meat greets intruders immediately upon entering.',
    mapId: 'map-caves',
    pin: { x: 32.6, y: 41.4 },
    subRooms: [
      {
        id: 'room-32',
        code: '32',
        name: 'Empty Gallery',
        summary: 'Bones, rotting corpses, and dead leaves. Careful searching yields 1 coin/round (1-2 cp, 3-4 sp, 5-6 ep), but noise rolls d6: 1=Owlbear (34), 2=2-12 Giant Rats, 3=Gray Ooze (33), 4-6=nothing.',
        treasure: 'Loose coins per round of risky searching.',
      },
      {
        id: 'room-33',
        code: '33',
        name: 'Shallow Pool (Gray Oozes)',
        summary: 'Damp glistening cavern with blind white fish swimming in a shallow pool holding a 1,300 gp jeweled goblet. 3 Gray Oozes lurk (pool edge, southwest ceiling, entry ceiling)—only 1-in-20 chance to spot unless prodding or holding 2+ torches aloft!',
        creatures: [
          { name: 'Gray Oozes', count: 3, ac: 8, hdOrLevel: 'HD 3*', hp: 15, attacks: '1 (Acid destroys armor)', damage: '1-8 rd 1, then 2-16', movement: "3'", save: 'F2', morale: 12, xpEach: 50, notes: 'Immune to cold & fire; nearly invisible on wet stone.' },
        ],
        treasure: 'Jewel-encrusted goblet worth 1,300 gp in shallow pool.',
      },
      {
        id: 'room-34',
        code: '34',
        name: "Owl Bear's Den",
        summary: 'Ferocious Owl Bear sleeps in the south end digesting a gnoll caught at dawn. Awakened, it roars and attacks with 2 claws and beak.',
        creatures: [
          { name: 'Owl Bear', count: 1, ac: 5, hdOrLevel: 'HD 5', hp: 30, attacks: '3 (Claw / Claw / Beak)', damage: '1-8 / 1-8 / 1-8', movement: "40'", save: 'F3', morale: 9, xpEach: 175 },
        ],
        treasure: 'Bone tube hidden in nesting sticks (1-in-6 per searcher/round) holding a Scroll of Protection from Undead.',
      },
    ],
  },
  {
    id: 'cave-H',
    code: 'H',
    name: 'Bugbear Lair',
    region: 'caves',
    zoneLabel: 'Upper Ravine · Northwest',
    dangerLevel: 'High',
    description:
      'Signs outside in kobold, orcish, and goblin read: "Safety, security and repose for all humanoids who enter — WELCOME! Report to first guard on left for hot meal and bed." A cunning trap for stragglers and runaway slaves.',
    dmNotes:
      '2 hunting bugbears return the next day with a corpse and 83 gp. Bugbears fight to the death except the Chieftain, who flees through his secret door to seek the Minotaur (I, 45).',
    mapId: 'map-caves',
    pin: { x: 37.1, y: 22.8 },
    subRooms: [
      {
        id: 'room-35',
        code: '35',
        name: 'Brazier Guard Room',
        summary: '3 bugbears roasting meat skewers over a brazier pretend friendliness, offering skewers before striking at +2 surprise bonus! Large alarm gong in room.',
        creatures: [
          { name: 'Bugbear Guards', count: 3, ac: 5, hdOrLevel: 'HD 3+1', hp: 11, attacks: '1 (+2 surprise)', damage: '2-8', movement: "30'", save: 'F3', morale: 9, xpEach: 50, notes: '2d10 gp each.' },
        ],
        treasure: '2d10 gp per bugbear.',
      },
      {
        id: 'room-36',
        code: '36',
        name: "Bugbear Chieftain's Room",
        summary: 'Ogre-strong Chieftain and fierce female mate. Secret stone slab door leads west to the Minotaur (Room 45).',
        creatures: [
          { name: 'Bugbear Chieftain', count: 1, ac: 5, hdOrLevel: 'HD 4+1', hp: 18, attacks: '1 (Hurls Hand Axe +1, then melee)', damage: '3-12 (d10+2)', movement: "30'", save: 'F4', morale: 9, xpEach: 125, notes: 'Key to Room 37, 29 pp, three 50 gp gems.' },
          { name: 'Chieftain Mate', count: 1, ac: 5, hdOrLevel: 'HD 3+1', hp: 12, attacks: '1', damage: '2-8', movement: "30'", save: 'F3', morale: 9, xpEach: 50, notes: '100 gp gold earrings.' },
        ],
        treasure:
          'Hand Axe +1; 29 pp, three 50 gp gems; 100 gp earrings; 6 silk pieces in bedding (20 gp ea). High ceiling ledge hides a gray chest (needs 3–4 strong characters to lower safely) with 1,462 sp, 200 gp alabaster/ivory statue, and 2 Potions of Healing (break if dropped).',
      },
      {
        id: 'room-37',
        code: '37',
        name: 'Spoils Room',
        summary: 'Locked heavy door (key in Room 36; smashing alerts Rooms 35 & 36). Contains Shield +1 used as a catnip tray, fine foods, hides, 3 ale barrels, tun of wine, and 20-flask oil keg.',
        treasure: 'Shield +1, 20-flask keg of oil, plus trade goods worth 400 gp at the Keep.',
      },
      {
        id: 'room-38',
        code: '38',
        name: 'Bugbear Common Room',
        summary: '3 males, 7 females, and 3 young bugbears amidst bedding piles.',
        creatures: [
          { name: 'Bugbear Males', count: 3, ac: 5, hdOrLevel: 'HD 3+1', hp: 12, attacks: '1', damage: '2-8', movement: "30'", save: 'F3', morale: 9, xpEach: 50, notes: '2d6 gp & sp each.' },
          { name: 'Bugbear Females', count: 7, ac: 6, hdOrLevel: 'HD 2', hp: 8, attacks: '1', damage: '1-8', movement: "30'", save: 'F2', morale: 8, xpEach: 20 },
          { name: 'Bugbear Young', count: 3, ac: 7, hdOrLevel: 'HD 1', hp: 3, attacks: '1', damage: '1-4', movement: "30'", save: 'F1', morale: 7, xpEach: 10 },
        ],
        treasure: 'Soot-blackened silver urn worth 175 gp by fireplace.',
      },
      {
        id: 'room-39',
        code: '39',
        name: 'Slave Pen Guard Room',
        summary: '2 male and 3 female bugbears with throwing spears watch the slave pens. Keys to Rooms 40 & 41 hang opposite the stairs.',
        creatures: [
          { name: 'Bugbear Male Jailers', count: 2, ac: 5, hdOrLevel: 'HD 3+1', hp: 10, attacks: '1 (Spear)', damage: '2-8', movement: "30'", save: 'F3', morale: 9, xpEach: 50, notes: '2d8 gp each.' },
          { name: 'Bugbear Female Jailers', count: 3, ac: 6, hdOrLevel: 'HD 2', hp: 7, attacks: '1 (Spear)', damage: '1-8', movement: "30'", save: 'F2', morale: 8, xpEach: 20, notes: 'd10 gp each.' },
        ],
        treasure: 'Keys to Slave Pens 40 & 41; 2d8 gp per male, d10 gp per female.',
      },
      {
        id: 'room-40',
        code: '40',
        name: 'Slave Pen (West)',
        summary: 'Padlocked iron door holding chained captives: 3 kobolds, 1 goblin, 4 orcs, and 2 human men-at-arms (optional: swap 2 kobolds & 1 orc for 1 dwarf F2 & 2 elves E1 who aid party in Caves). Humans serve 1 yr if armed; monsters desert.',
      },
      {
        id: 'room-41',
        code: '41',
        name: 'Slave Pen (East — Berserk Hero)',
        summary: 'Padlocked pen holding 3 hobgoblins, 2 gnolls, 1 rebel bugbear (hates his tribe, fights beside party!), and 1 huge evil 4th-level Fighter ("Hero") driven half-mad by captivity.',
        creatures: [
          { name: 'Evil Berserk Hero (Captive)', count: 1, ac: 9, hdOrLevel: 'F4', hp: 24, attacks: '1 (+4 to hit, Str 18)', damage: '4-9', movement: "40'", save: 'F4', morale: 10, xpEach: 125, notes: '50% chance/round in combat to strike friend instead of foe; betrays rescuers afterward for their loot!' },
          { name: 'Rebel Bugbear (Ally)', count: 1, ac: 7, hdOrLevel: 'HD 3+1', hp: 14, attacks: '1', damage: '2-8', movement: "30'", save: 'F3', morale: 9, notes: 'Fights against fellow bugbears & cave monsters.' },
        ],
      },
    ],
  },
  {
    id: 'cave-I',
    code: 'I',
    name: 'Caves of the Minotaur',
    region: 'caves',
    zoneLabel: 'Upper Ravine · West Labyrinth',
    dangerLevel: 'Deadly',
    description:
      'Twisting labyrinth enchanted with a Spell of Direction Confusion beginning 30\' inside—misdirect the party\'s mapper (secret saving throw 19–20 every few turns to shake it off). The Minotaur aids the bugbears for 1 human slave every 3 days, tossing unwanted cheap gear outside his cave mouth.',
    trapsOrSecrets: 'Direction Confusion spell disorients mappers 30\' past the entrance.',
    mapId: 'map-caves',
    pin: { x: 26.2, y: 32.8 },
    subRooms: [
      {
        id: 'room-42',
        code: '42',
        name: 'Stirge Cave',
        summary: '13 hungry flying stirges squeaking and hooting (90% chance party is not surprised). Blood drain auto-hits for 1-4/round once attached.',
        creatures: [
          { name: 'Stirges', count: 13, ac: 7, hdOrLevel: 'HD 1', hp: 3, attacks: '1 (+2 to hit)', damage: '1-3 + 1-4/rd drain', movement: "60'", save: 'F1', morale: 9, xpEach: 10 },
        ],
      },
      {
        id: 'room-43',
        code: '43',
        name: 'Fire Beetles (North)',
        summary: '3 hungry giant fire beetles attack immediately. Glowing glands illuminate 10\' red radius for 1-6 days after death.',
        creatures: [
          { name: 'Giant Fire Beetles', count: 3, ac: 4, hdOrLevel: 'HD 1+2', hp: 7, attacks: '1', damage: '2-8 (2d4)', movement: "40'", save: 'F1', morale: 7, xpEach: 15 },
        ],
      },
      {
        id: 'room-44',
        code: '44',
        name: 'Fire Beetles (South)',
        summary: '2 hungry giant fire beetles identical to Area 43.',
        creatures: [
          { name: 'Giant Fire Beetles', count: 2, ac: 4, hdOrLevel: 'HD 1+2', hp: 7, attacks: '1', damage: '2-8 (2d4)', movement: "40'", save: 'F1', morale: 7, xpEach: 15 },
        ],
      },
      {
        id: 'room-45',
        code: '45',
        name: "The Minotaur's Chamber",
        summary: 'Skull-decorated den of the fiendishly clever chain-clad Minotaur wielding Spear +1. Secret stone slab (needs 3+ humans & 1-on-d6 search to grasp) hides his hoard and passage to Bugbear Room 36.',
        creatures: [
          { name: 'The Minotaur', count: 1, ac: 4, hdOrLevel: 'HD 6', hp: 35, attacks: '1 (Spear +1) or 2 (Gore/Bite)', damage: '4-9 or 1-6 / 1-6', movement: "40'", save: 'F6', morale: 12, xpEach: 275, notes: 'Great chain coat + Spear +1. Charges with spear round 1, gores/bites round 2.' },
        ],
        treasure:
          'Behind stone slab: Locked chest (poison needle trap) with 930 gp & 310 ep; Staff of Healing; man/elf Plate Mail +1; locked coffer with 3 potions (Gaseous Form, Healing, Growth); locked chest with 3 jewels (1,600, 900, 600 gp).',
        trapsOrSecrets: 'Poison needle in treasure chest lock; 3-man secret stone slab door.',
      },
    ],
  },
  {
    id: 'cave-J',
    code: 'J',
    name: 'Gnoll Lair',
    region: 'caves',
    zoneLabel: 'High Cliff · Southwest (100 ft)',
    dangerLevel: 'High',
    description:
      'High southwest cave ("the big dog-men live very high in the caves"). Light or noise alerts Room 46 immediately. Loosely allied with the orcs—surviving gnolls retreat to orc caves if routed.',
    mapId: 'map-caves',
    pin: { x: 28.8, y: 85.4 },
    subRooms: [
      {
        id: 'room-46',
        code: '46',
        name: 'Entry Guard Room',
        summary: '4 gnolls (2 with bows fire until melee then run for help while 2 hold the passage).',
        creatures: [
          { name: 'Gnoll Guards', count: 4, ac: 5, hdOrLevel: 'HD 2', hp: 9, attacks: '1 (Bow / Weapon)', damage: '2-8', movement: "30'", save: 'F2', morale: 8, xpEach: 20, notes: 'd8 ep, sp, cp each.' },
        ],
        treasure: 'd8 each ep, sp, cp per gnoll.',
      },
      {
        id: 'room-47',
        code: '47',
        name: 'Inner Guard Room',
        summary: '3 males and 5 females battle-ready amidst pelts and crude bedding.',
        creatures: [
          { name: 'Gnoll Males', count: 3, ac: 5, hdOrLevel: 'HD 2', hp: 8, attacks: '1', damage: '2-8', movement: "30'", save: 'F2', morale: 8, xpEach: 20, notes: 'd6 gp each.' },
          { name: 'Gnoll Females', count: 5, ac: 6, hdOrLevel: 'HD 1+1', hp: 5, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 8, xpEach: 15, notes: 'd4 gp each.' },
        ],
        treasure: 'Sable cloak hanging on wall worth 450 gp; coins on bodies.',
      },
      {
        id: 'room-48',
        code: '48',
        name: 'Locked Armory & Ale Barrel',
        summary: 'Locked storehouse with weapons, a cursed Sword -1, and a leaking barrel of irresistibly fine ale (5-in-6 chance tasters drink 1-4 turns, singing loudly at -2 to hit!).',
        treasure: '7 shields, dwarf-sized chain mail, 12 hand axes, 3 longbows, 100 arrows, Sword -1 (cursed).',
        trapsOrSecrets: 'Cursed Sword -1; intoxicating ale barrel causes noisy drunkenness (-2 to hit for 1-4 turns).',
      },
      {
        id: 'room-49',
        code: '49',
        name: 'Gnoll Common Room',
        summary: 'Main tribal quarters: 6 males, 11 females, and 18 non-combatant young.',
        creatures: [
          { name: 'Gnoll Males', count: 6, ac: 5, hdOrLevel: 'HD 2', hp: 8, attacks: '1', damage: '2-8', movement: "30'", save: 'F2', morale: 8, xpEach: 20, notes: 'd6 ep & sp each.' },
          { name: 'Gnoll Females', count: 11, ac: 6, hdOrLevel: 'HD 1+1', hp: 5, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 8, xpEach: 15, notes: 'd10 sp each.' },
        ],
      },
      {
        id: 'room-50',
        code: '50',
        name: "Gnoll Chieftain's Quarters",
        summary: 'Gnoll Chieftain, 2 strong sons, and 4 females. Secret passage south (unknown to gnolls) leads to Shrine Room 63—just inside lies a dead human thief with Elven Boots and 12 gems!',
        creatures: [
          { name: 'Gnoll Chieftain', count: 1, ac: 3, hdOrLevel: 'HD 3', hp: 17, attacks: '1', damage: '4-10 (2d4+2)', movement: "30'", save: 'F3', morale: 10, xpEach: 35, notes: 'Plate pieces; 2×50 gp silver armbands, 39 gp. Can escape up chimney.' },
          { name: "Chieftain's Sons", count: 2, ac: 4, hdOrLevel: 'HD 2+1', hp: 10, attacks: '1', damage: '3-9 (2d4+1)', movement: "30'", save: 'F2', morale: 10, xpEach: 25, notes: 'd10 gp, ep, sp each.' },
          { name: 'Gnoll Females', count: 4, ac: 6, hdOrLevel: 'HD 1+1', hp: 5, attacks: '1', damage: '1-8', movement: "30'", save: 'F1', morale: 9, xpEach: 15, notes: '30 gp silver neck chain & 2d6 ep each.' },
        ],
        treasure:
          'Armbands (100 gp), 39 gp; pot under fireplace flagstone holds 200 cp, 157 sp, 76 ep, 139 gp. Dead thief in secret passage wears usable Elven Boots and belt purse with twelve 50 gp gems.',
      },
    ],
  },
  {
    id: 'cave-K',
    code: 'K',
    name: 'Shrine of Evil Chaos',
    region: 'caves',
    zoneLabel: 'Upper West Ravine · Cult Stronghold',
    dangerLevel: 'Deadly',
    description:
      'A 20\' cave mouth beyond twisted bloated trees breathes a foul draft into red-and-black veined vaulted halls. Smooth worn floors echo footsteps loudly (+2 chance of being surprised); continual noise summons 8 patrolling zombies in red-and-black uniforms wearing Amulets of Protection from Turning (turned as ghouls).',
    trapsOrSecrets:
      'Echoing stone halls (+2 surprise); patrolling zombie squad; cursed bronze relics in Room 55; mesmerizing west wall in Room 58; Medusa trap in Room 64.',
    mapId: 'map-caves',
    pin: { x: 16.4, y: 56.8 },
    subRooms: [
      {
        id: 'room-51',
        code: '51',
        name: 'Boulder-Filled Passage',
        summary: 'Sealed tunnel requiring 100 man-turns to clear. DM option: exits southwest of the ravine or connects directly to the Cave of the Unknown. Evil Priest uses Gaseous Form to escape here.',
      },
      {
        id: 'room-52',
        code: '52',
        name: 'Hall of Skeletons',
        summary: 'Dais and throne set with 4 red garnets (500 gp ea). 12 inert skeletons propped along the walls animate ONLY when intruders touch the dais or throne (turned as zombies due to amulets).',
        creatures: [
          { name: 'Animated Skeletons (Amulet)', count: 12, ac: 7, hdOrLevel: 'HD 1', hp: 3, attacks: '1 (Scimitar)', damage: '1-6', movement: "40'", save: 'F1', morale: 12, xpEach: 10, notes: 'Turned as zombies; inert until throne/dais touched.' },
        ],
        treasure: '4 large garnets worth 500 gp each set in throne back.',
      },
      {
        id: 'room-53',
        code: '53',
        name: 'Zombie Guard Hall',
        summary: '8 zombies (4 at each end) attack anyone not wearing temple robes and matching chaos amulet.',
        creatures: [
          { name: 'Temple Zombie Guards', count: 8, ac: 8, hdOrLevel: 'HD 2', hp: 8, attacks: '1 (Battle Axe)', damage: '1-8', movement: "40'", save: 'F1', morale: 12, xpEach: 20, notes: 'Turned as ghouls due to amulets.' },
        ],
      },
      {
        id: 'room-54',
        code: '54',
        name: "Acolytes' Chamber",
        summary: '4 rusty-red robed 1st-level evil clerics in chain mail. Leader wears Amulet of Protection from Good (+1 saves, -1 enemy hits).',
        creatures: [
          { name: 'Evil Acolytes', count: 4, ac: 5, hdOrLevel: 'C1', hp: 4, attacks: '1 (Mace)', damage: '1-6', movement: "30'", save: 'C1', morale: 8, xpEach: 10, notes: '10 gp each; leader has Amulet of Protection from Good.' },
        ],
        treasure: '40 gp total; Amulet of Protection from Good.',
      },
      {
        id: 'room-55',
        code: '55',
        name: 'Chapel of Evil Chaos',
        summary: 'Red-and-black checkerboard floor, demonic tapestry, blood-stained altar bearing 4 cursed ancient bronze vessels (2×1,000 gp cups, 2,000 gp bowl, 2,000 gp ewer).',
        trapsOrSecrets:
          'CURSED RELICS: Touching forces Save vs. Magic at -2 or fall under demonic spell within 6 days (becoming evil guardian). Attempting to destroy sounds the Great Bell (58), summoning Shrine defenders in 3 rounds!',
        treasure: '4 bronze evil relics (6,000 gp nominal value—cursed!).',
      },
      {
        id: 'room-56',
        code: '56',
        name: "Adepts' Chamber",
        summary: '4 black-and-maroon robed 2nd-level evil clerics in plate mail with Amulets of Protection from Good (AC 2 vs. good). Cast spells first, flee to strike Great Bell (58) if losing.',
        creatures: [
          { name: 'Evil Adepts', count: 4, ac: 3, hdOrLevel: 'C2', hp: 8, attacks: '1 (Mace / Spells)', damage: '1-6', movement: "20'", save: 'C2', morale: 8, xpEach: 25, notes: 'AC 2 vs. good; spells: 2×Cause Light Wounds, Light, Cause Fear. 20 gp, 5 pp, 40 gp copper skull chain each.' },
        ],
        treasure: '80 gp, 20 pp, 4×40 gp chains, 175 gp copper dishes. Destroying evil writings awards +600 bonus XP to non-evil parties!',
      },
      {
        id: 'room-57',
        code: '57',
        name: 'Hall of Undead Warriors',
        summary: '40 undead standing in four ranks (20 skeletons facing south, 20 zombies facing north). March into Temple (58) when the Great Iron Bell rings.',
        creatures: [
          { name: 'Armored Skeletons', count: 20, ac: 6, hdOrLevel: 'HD 1', hp: 3, attacks: '1', damage: '1-6', movement: "40'", save: 'F1', morale: 12, xpEach: 10, notes: 'Chain rags & shields; turned as zombies.' },
          { name: 'Armored Zombies', count: 20, ac: 5, hdOrLevel: 'HD 2', hp: 8, attacks: '1', damage: '1-8', movement: "40'", save: 'F1', morale: 12, xpEach: 20, notes: 'Chain mail; turned as ghouls.' },
        ],
      },
      {
        id: 'room-58',
        code: '58',
        name: 'Temple of Evil Chaos',
        summary: '30\'-high vaulted black-stone sanctuary with great iron alarm bell, 3 blood-veined altars, bone chairs, and an ivory/gold throne encrusted with 21 gems (7,000 gp total). Upon entry, 8 black candelabras ignite in red light and hypnotic forms dance on the translucent red west wall.',
        trapsOrSecrets:
          'Looking at the west wall requires Save vs. Spells or chant a hymn to Chaos (1 chant alerts Priest\'s guards; 3 chants ring the Great Bell summoning all 40 undead!). Zombie guards enter in 3 rounds regardless.',
        treasure: 'Ivory throne gems: 10×100 gp black stones, 10×500 gp red stones, 1×1,000 gp red stone (7,000 gp total).',
      },
      {
        id: 'room-59',
        code: '59',
        name: 'Chambers of the Evil Priest (& 59g)',
        summary: 'Lavish anteroom (59g) guarded by 3 plate-armored zombies, leading to the Evil High Priest\'s crimson-and-black private chamber (59). Secret wardrobe escape spills 500 gp & fifty 10 gp gems to distract pursuers!',
        creatures: [
          { name: 'Evil High Priest', count: 1, ac: 0, hdOrLevel: 'C3', hp: 14, attacks: '1 (+1 Snake Staff)', damage: '2-7 (coils 1d4 turns)', movement: "20'", save: 'C3', morale: 10, xpEach: 65, notes: 'AC -1 vs. good (Plate +1, Shield +1, Amulet). Spells: Cause Light Wounds, Cause Fear. Scroll: Detect Magic, Hold Person, Silence 15\'. Potion of Gaseous Form.' },
          { name: 'Plate-Armored Zombies (59g)', count: 3, ac: 2, hdOrLevel: 'HD 2', hp: 13, attacks: '1', damage: '1-8', movement: "40'", save: 'F1', morale: 12, xpEach: 20, notes: 'Plate & shield; stand motionless until summoned or entered.' },
        ],
        treasure:
          '59g: 500 gp gold flagon + nine 100 gp cups. 59: 1,400 gp black-gem ring, 51 pp, Snake Staff, Plate +1, Shield +1, Cleric Scroll, Potion of Gaseous Form, two 100 gp idol eyes, wardrobe decoy hoard (500 gp + fifty 10 gp gems).',
        trapsOrSecrets: 'Demon idol over bed topples for 2d6 damage if touched by anyone other than the Priest.',
      },
      {
        id: 'room-60',
        code: '60',
        name: 'Guest Chamber',
        summary: 'Lower chamber with grim tapestries and a polished mirror hidden beneath a velvet table cloth (handy against the Medusa in Room 64!).',
        treasure: 'Polished mirror under velvet cloth.',
      },
      {
        id: 'room-61',
        code: '61',
        name: 'Torture Chamber',
        summary: 'Rack, iron maiden, tongs, and spectator chairs overseen by a burly 3rd-level Fighter Torturer.',
        creatures: [
          { name: 'The Torturer', count: 1, ac: 5, hdOrLevel: 'F3', hp: 19, attacks: '1 (Battle Axe)', damage: '3-8 (1d6+2)', movement: "30'", save: 'F3', morale: 8, xpEach: 50, notes: 'Chain mail under black leather.' },
        ],
        treasure: 'Hidden in mattress: 135 gp and 700 gp bracelet.',
      },
      {
        id: 'room-62',
        code: '62',
        name: 'The Crypt',
        summary: 'Bolted hall of coffins and sarcophagi. The 6th tomb opened unleashes a level-draining Wight guarding a secret compartment.',
        creatures: [
          { name: 'Tomb Wight', count: 1, ac: 5, hdOrLevel: 'HD 3*', hp: 13, attacks: '1 (Energy Drain)', damage: 'Drain 1 Level', movement: "30'", save: 'F2', morale: 12, xpEach: 50, notes: 'Hit only by silver or magic weapons!' },
        ],
        treasure: 'Secret compartment in Wight\'s tomb: Sword +2, Scroll of Protection from Undead, Helm of Alignment Change, gem-hilted silver dagger (800 gp).',
      },
      {
        id: 'room-63',
        code: '63',
        name: 'Temple Storage Chamber',
        summary: 'Stacked crates and sacks with secret door to Gnoll Chieftain Room 50. Staying >3 rounds brings a Gelatinous Cube blocking the corridor!',
        creatures: [
          { name: 'Gelatinous Cube', count: 1, ac: 8, hdOrLevel: 'HD 4*', hp: 22, attacks: '1 (Paralyzation)', damage: '2-8 + Paralyze', movement: "20'", save: 'F2', morale: 12, xpEach: 125 },
        ],
        treasure: 'Inside cube: d12 each cp, sp, ep, gp, pp + Wand of Enemy Detection (9 charges; dissolves if not recovered within 1 turn of death!).',
      },
      {
        id: 'room-64',
        code: '64',
        name: 'Prison Cell (The Medusa)',
        summary: 'Locked, barred iron cell with a viewing window. Appears to hold a scantily clad captive maiden around a corner—actually a captured Medusa! Promises her Potion of Stone to Flesh (6 doses) if freed, but immediately tries to petrify rescuers.',
        creatures: [
          { name: 'Captive Medusa', count: 1, ac: 8, hdOrLevel: 'HD 4**', hp: 20, attacks: '1 (Asp-hair + Petrifying Gaze)', damage: '1-6 + Poison (Save or die)', movement: "30'", save: 'F4', morale: 8, xpEach: 175, notes: 'Viewing face forces Save vs. Turn to Stone. Carries vial of Stone to Flesh (6 doses).' },
        ],
        treasure: 'Vial of Potion of Stone to Flesh (enough for 6 petrified victims).',
      },
    ],
  },
];
