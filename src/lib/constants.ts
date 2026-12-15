export const PUZZLE_VERSION = "v2027.1";

export const BUSINESS_CATEGORIES = [
  "E-Commerce & Retail",
  "Real Estate & Construction",
  "Healthcare & Clinics",
  "Hospitality, Food & Beverage",
  "Professional Services & Consulting",
  "Education & EdTech",
  "Manufacturing & Industrial",
  "Beauty, Wellness & Fitness",
  "Automotive & Mobility",
  "Technology & SaaS",
  "Fashion & Lifestyle",
  "Other High-Growth Business",
];

export const WEBSITE_REQUIREMENTS = [
  "High-Converting Corporate / Brand Website",
  "Full E-Commerce Storefront",
  "Lead Generation & Booking Platform",
  "Custom Web Application / Portal",
  "Complete Website Redesign & Optimization",
];

export interface RoomMeta {
  number: number;
  code: string;
  title: string;
  subtitle: string;
  maxScore: number;
  maxMistakes: number;
  parTimeSeconds: number;
  ambientColor: number;
  accentColor: number;
  fogColor: number;
  aiGreeting: string;
}

export const ROOMS: RoomMeta[] = [
  {
    number: 1,
    code: "CHAMBER 01",
    title: "THE AWAKENING",
    subtitle: "Abandoned Research Laboratory",
    maxScore: 1000,
    maxMistakes: 4,
    parTimeSeconds: 180,
    ambientColor: 0xcbd5e1,
    accentColor: 0xe2e8f0,
    fogColor: 0x060709,
    aiGreeting: "Welcome, subject. You have entered PROTOCOL-09. Five security layers remain.",
  },
  {
    number: 2,
    code: "CHAMBER 02",
    title: "THE SECURITY GRID",
    subtitle: "Futuristic Power & Circuit Chamber",
    maxScore: 1500,
    maxMistakes: 4,
    parTimeSeconds: 240,
    ambientColor: 0xd4d8df,
    accentColor: 0x38bdf8,
    fogColor: 0x05080d,
    aiGreeting: "Layer 01 breached. Reroute facility power without triggering corrupted nodes.",
  },
  {
    number: 3,
    code: "CHAMBER 03",
    title: "THE MEMORY VAULT",
    subtitle: "Holographic Sequence Chamber",
    maxScore: 1500,
    maxMistakes: 3,
    parTimeSeconds: 210,
    ambientColor: 0xe2e8f0,
    accentColor: 0xf59e0b,
    fogColor: 0x09070a,
    aiGreeting: "Cognitive memory test initiated. Raw recall is insufficient—transform the sequence.",
  },
  {
    number: 4,
    code: "CHAMBER 04",
    title: "THE PARADOX ENGINE",
    subtitle: "Interconnected Mechanical Core",
    maxScore: 2000,
    maxMistakes: 4,
    parTimeSeconds: 270,
    ambientColor: 0xd1d5db,
    accentColor: 0xef4444,
    fogColor: 0x0a0607,
    aiGreeting: "Every gear is coupled. Every switch alters another. Calculate before you turn.",
  },
  {
    number: 5,
    code: "CHAMBER 05",
    title: "THE LAST PROTOCOL",
    subtitle: "AI Core Final Security Chamber",
    maxScore: 4000,
    maxMistakes: 3,
    parTimeSeconds: 360,
    ambientColor: 0xffffff,
    accentColor: 0xf8fafc,
    fogColor: 0x040507,
    aiGreeting: "Final layer reached. Synthesize everything you discovered—or remain trapped forever.",
  },
];

export const CLUE_CATALOG: Record<
  string,
  { id: string; room: number; title: string; content: string; isDecoy?: boolean }
> = {
  CLUE_R1_GRID: {
    id: "CLUE_R1_GRID",
    room: 1,
    title: "Lab Compartment Data-Chip",
    content:
      "SECURITY GRID DIRECTIVE: Energize Destination Nodes (0,4) and (4,4). Avoid Corrupted Node (2,2). Memory Vault Shift: +2 on ODD positions. Cipher Fragment 1: DELTA.",
  },
  CLUE_R2_MEMORY: {
    id: "CLUE_R2_MEMORY",
    room: 2,
    title: "Grid Telemetry Key",
    content:
      "MEMORY VAULT RING: [ALPHA, BETA, GAMMA, DELTA, OMEGA, SIGMA]. Apply +2 cyclic shift to 1st, 3rd, and 5th glyphs. Cipher Fragment 2: OMEGA.",
  },
  CLUE_R3_GEARS: {
    id: "CLUE_R3_GEARS",
    room: 3,
    title: "Vault Resonance Schematic",
    content:
      "PARADOX ENGINE TARGETS: Outer = 180°, Middle = 90°, Inner = 270°. Cipher Fragment 3: 904.",
  },
  CLUE_R4_CORE: {
    id: "CLUE_R4_CORE",
    room: 4,
    title: "Paradox Engine Override Key",
    content:
      "CORE ACTIVATION ORDER: [GATEWAY -> GRID -> VAULT -> PARADOX]. Master Cipher = [Frag1]-[Frag2]-[Frag3].",
  },
  DECOY_LOG_A: {
    id: "DECOY_LOG_A",
    room: 1,
    title: "Corrupted Maintenance Memo",
    content: "DEPRECATED: Old override code was ALPHA-000. Do not use after 2025.",
    isDecoy: true,
  },
  DECOY_LOG_B: {
    id: "DECOY_LOG_B",
    room: 3,
    title: "Damaged AI Echo",
    content: "UNVERIFIED: Corrupted node (2,2) is safe to route power through.",
    isDecoy: true,
  },
};
