import { Campaign } from '../types';
import { B2_KEEP_LOCATIONS } from './b2Keep';
import { B2_WILDERNESS_LOCATIONS } from './b2Wilderness';
import { B2_CAVE_LOCATIONS } from './b2Caves';
import { B2_RUMORS } from './b2Reference';

export const B2_CAMPAIGN: Campaign = {
  id: 'b2-keep-on-the-borderlands',
  code: 'Module B2 · TSR 9034',
  title: 'The Keep on the Borderlands',
  subtitle: 'Introductory Sandbox Campaign for Dungeons & Dragons Basic Set',
  author: 'Gary Gygax',
  system: 'D&D Basic Set (B/X)',
  levelRange: 'Levels 1–3',
  partySize: '6–9 Characters (incl. Cleric & Magic-User)',
  publisherNote: 'TSR Hobbies, Inc. · © 1980, 1981 · ISBN 0-935696-47-4',
  pdfUrl: '/assets/aistudio/Dungeon_Module_B2__The_Keep_on_the_Borderlands_c205735f.pdf',
  heroArtUrl: '/assets/b2/art_owlbear.jpg',
  backgroundReadAloud:
    'The Realm of mankind is narrow and constricted. Always the forces of Chaos press upon its borders, seeking to enslave its populace, rape its riches, and steal its treasures. Bold adventurers from the Realm set off for the Borderlands to seek their fortune. Ahead, up the winding road, atop a sheer-walled mount of stone, looms the great KEEP. Here, at one of civilization\'s strongholds between good lands and bad, you will base yourselves and equip for forays against the wicked monsters who lurk in the wilds. Somewhere nearby, amidst the dark forests and tangled fens, are the Caves of Chaos where fell creatures lie in wait.',
  startReadAloud:
    'You have travelled for many days, leaving the Realm and entering into the wilder area of the Borderlands. You now move up a narrow, rocky track. A sheer wall of natural stone is on your left, the path falling away to a steep cliff on the right. Ahead stands the main gate to the KEEP. The blue-clad men-at-arms who guard the entrance shout at you to give your names and state your business. Along the wall curious faces peer down—eager to welcome new champions of Law, but ready with crossbow and pole arm to give another sort of welcome to enemies.',
  cavesReadAloud:
    'The forest grows dense, tangled, and gloomy until you step out of the thicket into a ravine 200 feet wide and 440 feet long, framed by 100-foot walls of dark, streaked rock. At varying heights along both walls gape the black mouths of cave openings. The sunlight is dim, the air dank and oppressive. A vulture gazes hungrily from a dead tree as croaking ravens rise from the canyon floor, revealing gleaming ivory bones and skulls scattered amidst the rubble. You have discovered the Caves of Chaos.',
  dmOverviewNotes: [
    'Use the Keep as a living home base: townspeople are law-abiding, guards patrol irregularly, and criminal acts trigger an immediate alarm (guard arrives in 1–2 turns).',
    'For parties smaller than 6 characters, advise them to start at the lower northern caves (Area A: Kobolds) and encourage hiring mercenary men-at-arms at the Tavern (Area 15).',
    'Tribal warfare: Goblins and Hobgoblins constantly feud with Orcs and Gnolls, Kobolds try to stay unnoticed, and Bugbears prey on stragglers. Clever parties can play tribes against one another.',
    'Time & Healing: Inside the dungeon, 1 exploration turn = 10 minutes (120\' movement); 1 entire melee = 1 turn for recovery. Characters heal 1–3 hp naturally per 24 hours of full rest.',
    'Advancement: Award 1 XP per 1 gp of recovered non-magical treasure plus monster XP, split equally among surviving PCs (retainers earn half XP).',
  ],
  maps: [
    {
      id: 'map-caves',
      name: 'Caves of Chaos (Dungeon Map)',
      region: 'caves',
      scale: '1 square = 10 feet',
      imageUrl: '/assets/b2/map_caves_of_chaos.jpg',
      description: 'Original TSR blueprint dungeon map spanning Areas A–K (Rooms 1–64) across three contour elevations.',
    },
    {
      id: 'map-keep',
      name: 'Map of the Keep',
      region: 'keep',
      scale: '1 square = 10 feet',
      imageUrl: '/assets/b2/map_keep.jpg',
      description: 'Outer Bailey, Inner Bailey, and Keep Fortress (Areas 1–27) with battlements, ballistae, and catapult placements.',
    },
    {
      id: 'map-wilderness',
      name: 'Borderlands Wilderness Map',
      region: 'wilderness',
      scale: '1 square = 100 yards',
      imageUrl: '/assets/b2/map_wilderness.jpg',
      description: 'Regional wilderness between the Keep, Southern Fens, Northern Forest, Cave of the Unknown, and Caves of Chaos.',
    },
    {
      id: 'map-guild',
      name: 'Guild House Floor Plan (Area 16)',
      region: 'floorplan',
      scale: '1 square = 2 feet',
      imageUrl: '/assets/b2/map_guild_house.jpg',
      description: 'Sample two-story Keep building floor plan showing secret fireplace door, office railing, and fee drop-chute.',
    },
  ],
  locations: [
    ...B2_KEEP_LOCATIONS,
    ...B2_WILDERNESS_LOCATIONS,
    ...B2_CAVE_LOCATIONS,
  ],
  rumors: B2_RUMORS,
  isBuiltIn: true,
};

export const INITIAL_CAMPAIGNS: Campaign[] = [B2_CAMPAIGN];
