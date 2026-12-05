// Three handcrafted, verified levels for Borrow Magnet Gardens (960 x 580 virtual arena)
window.SEED_TYPES = {
  sun: {
    id: 'sun',
    name: 'Sunflower',
    color: '#f59e0b',
    accent: '#fef08a',
    petal: '#fbbf24',
    center: '#78350f'
  },
  // rose, sky, and mint are new seed types added to the game
  rose: {
    id: 'rose',
    name: 'Roseberry',
    color: '#f43f5e',
    accent: '#fecdd3',
    petal: '#fb7185',
    center: '#881337'
  },
  // sky and mint are new seed types added to the game
  sky: {
    id: 'sky',
    name: 'Skybell',
    color: '#0ea5e9',
    accent: '#bae6fd',
    petal: '#38bdf8',
    center: '#0c4a6e'
  },
  // mint is a new seed type added to the game
  mint: {
    id: 'mint',
    name: 'Mintleaf',
    color: '#10b981',
    accent: '#a7f3d0',
    petal: '#34d399',
    center: '#064e3b'
  }
};

window.LEVELS = [
  // ================= LEVEL 1: EASY =================
  {
    id: 0,
    number: 1,
    difficulty: 'EASY',
    diffClass: 'diff-easy',
    name: 'Sprouting Meadow',
    subtitle: '2 Seeds • Learn Borrowing & Polarity',
    theme: 'meadow',
    energyLimit: 12,
    parTransfers: 4,
    playerStart: { x: 130, y: 290 },
    instruction:
      'Walk with WASD/Arrows. Click the red North (+) Totem to BORROW its magnet, then click a Seed or Empty Totem to TRANSFER it. Opposite poles (N ↔ S) attract!',
    walls: [
      // Gentle central hedge divider with spacious top and bottom paths
      { x: 455, y: 175, w: 46, h: 230, type: 'hedge', blockPlayer: true, blockSeed: true }
    ],
    pedestals: [
      { id: 'p1', x: 165, y: 290, pole: 'N', label: 'Meadow Totem' },
      { id: 'p2', x: 865, y: 125, pole: null, label: 'North-Hill Totem' },
      { id: 'p3', x: 865, y: 455, pole: 'S', label: 'South-Hill Totem' }
    ],
    seeds: [
      { id: 's1', type: 'sun', x: 255, y: 135, pole: null },
      { id: 's2', type: 'rose', x: 255, y: 445, pole: null }
    ],
    plots: [
      { id: 'pl1', type: 'sun', x: 765, y: 125 },
      { id: 'pl2', type: 'rose', x: 765, y: 455 }
    ],
    blockers: [],
    decorFlowers: [
      { x: 85, y: 80, color: '#fde047' },
      { x: 355, y: 95, color: '#f9a8d4' },
      { x: 365, y: 495, color: '#93c5fd' },
      { x: 615, y: 285, color: '#fde047' },
      { x: 880, y: 290, color: '#a7f3d0' }
    ]
  },

  // ================= LEVEL 2: MEDIUM =================

  {
    id: 1,
    number: 2,
    difficulty: 'MEDIUM',
    diffClass: 'diff-medium',
    name: 'Breezy Terrace',
    subtitle: '3 Seeds • Moving Beetles & Seed Fence',
    theme: 'terrace',
    energyLimit: 14,
    parTransfers: 7,
    playerStart: { x: 105, y: 290 },
    instruction:
      'Watch out for patrolling Garden Beetles! Seeds can roll under the wooden Seed Fence on the right—transfer a magnet onto the Totem inside from outside the fence.',
    walls: [
      // Left hedge pillars creating three lanes
      { x: 315, y: 24, w: 34, h: 115, type: 'hedge', blockPlayer: true, blockSeed: true },
      { x: 315, y: 235, w: 34, h: 110, type: 'hedge', blockPlayer: true, blockSeed: true },
      { x: 315, y: 441, w: 34, h: 115, type: 'hedge', blockPlayer: true, blockSeed: true },
      // Seed-only wooden picket fence enclosing the Skybell alcove (blocks player, lets seeds roll under)
      { x: 685, y: 205, w: 251, h: 22, type: 'seedgate', blockPlayer: true, blockSeed: false },
      { x: 685, y: 205, w: 22, h: 170, type: 'seedgate', blockPlayer: true, blockSeed: false },
      { x: 685, y: 353, w: 251, h: 22, type: 'seedgate', blockPlayer: true, blockSeed: false }
    ],
    pedestals: [
      { id: 'p1', x: 130, y: 195, pole: 'N', label: 'Terrace Totem A' },
      { id: 'p2', x: 130, y: 385, pole: 'S', label: 'Terrace Totem B' },
      { id: 'p3', x: 855, y: 290, pole: null, label: 'Alcove Totem' },
      { id: 'p4', x: 870, y: 105, pole: null, label: 'Upper Totem' },
      { id: 'p5', x: 870, y: 475, pole: null, label: 'Lower Totem' }
    ],
    seeds: [
      { id: 's1', type: 'sun', x: 195, y: 105, pole: null },
      { id: 's2', type: 'sky', x: 225, y: 290, pole: null },
      { id: 's3', type: 'rose', x: 195, y: 475, pole: null }
    ],
    plots: [
      { id: 'pl1', type: 'sun', x: 775, y: 105 },
      { id: 'pl2', type: 'sky', x: 775, y: 290 },
      { id: 'pl3', type: 'rose', x: 775, y: 475 }
    ],
    blockers: [
      {
        id: 'b1',
        kind: 'beetle',
        x1: 425,
        y1: 95,
        x2: 425,
        y2: 485,
        speed: 115,
        radius: 21,
        startT: 0.1
      },
      {
        id: 'b2',
        kind: 'beetle',
        x1: 545,
        y1: 485,
        x2: 545,
        y2: 95,
        speed: 128,
        radius: 21,
        startT: 0.25
      }
    ],
    decorFlowers: [
      { x: 75, y: 70, color: '#fde047' },
      { x: 75, y: 505, color: '#fda4af' },
      { x: 485, y: 290, color: '#bae6fd' },
      { x: 895, y: 180, color: '#a7f3d0' }
    ]
  },

  // ================= LEVEL 3: HARD =================

  {
    id: 2,
    number: 3,
    difficulty: 'HARD',
    diffClass: 'diff-hard',
    name: 'Clockwork Conservatory',
    subtitle: '4 Seeds • 10 Transfers Only • 3 Blockers',
    theme: 'conservatory',
    energyLimit: 10,
    parTransfers: 8,
    playerStart: { x: 90, y: 290 },
    instruction:
      'Limited Magnetic Energy (10 transfers)! Only 2 charges exist. Place South (-) on the central Hub Totem or inside Seed Fences, borrow charges back from bloomed flowers, and time past the Clockwork Blockers!',
    walls: [

      // Left conservatory stone hedges
      { x: 290, y: 165, w: 32, h: 85, type: 'hedge', blockPlayer: true, blockSeed: true },
      { x: 290, y: 330, w: 32, h: 85, type: 'hedge', blockPlayer: true, blockSeed: true },
      // Top-right Seed-Only Fence enclosing Sunflower plot
      { x: 680, y: 24, w: 22, h: 170, type: 'seedgate', blockPlayer: true, blockSeed: false },
      { x: 680, y: 172, w: 256, h: 22, type: 'seedgate', blockPlayer: true, blockSeed: false },
      // Bottom-right Seed-Only Fence enclosing Roseberry plot
      { x: 680, y: 386, w: 22, h: 170, type: 'seedgate', blockPlayer: true, blockSeed: false },
      { x: 680, y: 386, w: 256, h: 22, type: 'seedgate', blockPlayer: true, blockSeed: false }
    ],
    pedestals: [
      { id: 'p1', x: 95, y: 185, pole: 'N', label: 'West North Totem' },
      { id: 'p2', x: 95, y: 395, pole: 'S', label: 'West South Totem' },
      { id: 'p3', x: 855, y: 105, pole: null, label: 'Sun Alcove Totem' },
      { id: 'p4', x: 855, y: 475, pole: null, label: 'Rose Alcove Totem' },
      { id: 'p5', x: 625, y: 290, pole: null, label: 'Conservatory Hub' }
    ],
    seeds: [
      { id: 's1', type: 'sun', x: 165, y: 105, pole: null },
      { id: 's2', type: 'sky', x: 235, y: 225, pole: null },
      { id: 's3', type: 'mint', x: 235, y: 355, pole: null },
      { id: 's4', type: 'rose', x: 165, y: 475, pole: null }
    ],
    plots: [
      { id: 'pl1', type: 'sun', x: 775, y: 105 },
      { id: 'pl2', type: 'sky', x: 545, y: 240 },
      { id: 'pl3', type: 'mint', x: 545, y: 340 },
      { id: 'pl4', type: 'rose', x: 775, y: 475 }
    ],
    blockers: [
      {
        id: 'b1',
        kind: 'beetle',
        x1: 355,
        y1: 115,
        x2: 635,
        y2: 115,
        speed: 140,
        radius: 20,
        startT: 0.0
      },
      {
        id: 'b2',
        kind: 'beetle',
        x1: 380,
        y1: 180,
        x2: 380,
        y2: 400,
        speed: 132,
        radius: 20,
        startT: 0.35
      },
      {
        id: 'b3',
        kind: 'log',
        x1: 635,
        y1: 465,
        x2: 355,
        y2: 465,
        speed: 145,
        radius: 22,
        startT: 0.15
      }
    ],
    decorFlowers: [
      { x: 60, y: 65, color: '#fde047' },
      { x: 60, y: 515, color: '#fda4af' },
      { x: 465, y: 290, color: '#a7f3d0' },
      { x: 895, y: 290, color: '#bae6fd' }
    ]
  }
];

// Beginner Interactive Tutorial & Free Practice Garden
window.TRAINING_LEVELS = {
  tutorial: {
    id: 'tutorial',
    isTutorial: true,
    number: 0,
    difficulty: 'TUTORIAL',
    diffClass: 'diff-tutorial',
    name: 'Beginner Garden Tutorial',
    subtitle: 'Step-by-Step Interactive Guide',
    theme: 'meadow',
    energyLimit: 99,
    unlimitedEnergy: true,
    playerStart: { x: 130, y: 290 },
    moveTarget: { x: 280, y: 290, radius: 34 },
    instruction: 'Follow each step one at a time to learn Move, Select, Borrow, Transfer, and Guide!',
    walls: [],
    pedestals: [
      { id: 'p1', x: 410, y: 205, pole: 'N', label: 'North Totem' },
      { id: 'p2', x: 865, y: 290, pole: 'S', label: 'South Totem' }
    ],
    seeds: [
      { id: 's1', type: 'sun', x: 560, y: 290, pole: null }
    ],
    plots: [
      { id: 'pl1', type: 'sun', x: 770, y: 290 }
    ],
    blockers: [],
    decorFlowers: [
      { x: 95, y: 115, color: '#fde047' },
      { x: 220, y: 470, color: '#f9a8d4' },
      { x: 495, y: 105, color: '#93c5fd' },
      { x: 675, y: 480, color: '#a7f3d0' },
      { x: 880, y: 120, color: '#fde047' }
    ]
  },
// ================= LEVEL 0: PRACTICE GARDEN =================
  practice: {
    id: 'practice',
    isPractice: true,
    number: 0,
    difficulty: 'PRACTICE',
    diffClass: 'diff-practice',
    name: 'Practice Garden',
    subtitle: 'Free Sandbox • Unlimited Energy',
    theme: 'meadow',
    energyLimit: 999,
    unlimitedEnergy: true,
    playerStart: { x: 135, y: 290 },
    instruction:
      'Practice Garden (Unlimited Energy!): Move with WASD/Arrows, Left-Click to Select/Borrow/Transfer, Q to Attract, E or Right-Click to Repel. Restart anytime!',
    walls: [
      { x: 520, y: 245, w: 38, h: 90, type: 'hedge', blockPlayer: true, blockSeed: true }
    ],
    // Four pedestals for all four seed types, two seeds, and two plots
    pedestals: [
      { id: 'p1', x: 185, y: 175, pole: 'N', label: 'North Totem' },
      { id: 'p2', x: 185, y: 405, pole: 'S', label: 'South Totem' },
      { id: 'p3', x: 860, y: 165, pole: null, label: 'Upper Empty Totem' },
      { id: 'p4', x: 860, y: 415, pole: null, label: 'Lower Empty Totem' }
    ],
    // Two seeds and two plots for the player to practice with
    seeds: [
      { id: 's1', type: 'sun', x: 340, y: 175, pole: null },
      { id: 's2', type: 'sky', x: 340, y: 405, pole: null }
    ],
    // Two plots for the player to practice transferring seeds into
    plots: [
      { id: 'pl1', type: 'sun', x: 755, y: 165 },
      { id: 'pl2', type: 'sky', x: 755, y: 415 }
    ],
    blockers: [],
    // Decorative flowers for visual appeal in the practice garden
    decorFlowers: [
      { x: 80, y: 80, color: '#fde047' },
      { x: 80, y: 500, color: '#bae6fd' },
      { x: 455, y: 95, color: '#f9a8d4' },
      { x: 455, y: 495, color: '#a7f3d0' },
      { x: 900, y: 290, color: '#fde047' }
    ]
  }
};
