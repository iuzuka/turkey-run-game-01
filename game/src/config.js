// config.js — every tunable number for Turkey Run lives here, so the
// world, the renderer and the screenshots all agree on one set of rules.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const GROUND_Y = 680;

// The turkey runs at a fixed screen x; the world scrolls past it.
export const TURKEY_X = 220;
export const TURKEY_W = 74;
export const TURKEY_H = 62;

export const GRAVITY = 2400;
export const JUMP_V = -880;
export const DOUBLE_JUMP_V = -780;
export const SLIDE_TIME = 0.55;

// Scroll speed in px/s. It grows with distance so the kitchen is faster
// than the farmyard.
export const BASE_SPEED = 270;
export const SPEED_PER_100M = 9;
export const MAX_SPEED = 540;

export const PX_PER_METER = 30;
export const GOAL_M = 1500;

// The farmer gap: 100 means the turkey is far ahead, 0 means caught.
export const GAP_START = 60;
export const GAP_MAX = 100;
export const GAP_DECAY_PER_S = 1.1;
export const GAP_HIT_LOSS = 26;
export const GAP_DASH_GAIN = 6;
export const GAP_NEAR_MISS_GAIN = 3;
export const DASH_COOLDOWN = 2.5;

export const START_LIVES = 3;
export const INVULN_TIME = 1.2;

// Pickup values.
export const CORN_POINTS = 10;
export const FEATHER_POINTS = 50;

// Three stages, each with its own palette, scenery and hazards.
export const STAGES = [
  {
    name: 'Farmyard',
    from: 0,
    to: 500,
    skyTop: '#f7c873',
    skyBottom: '#f2a35e',
    ground: '#7fae4c',
    groundDark: '#5d8a38',
    accent: '#b4762a',
    hazards: ['fence', 'hay', 'puddle', 'scarecrow'],
  },
  {
    name: 'Barn',
    from: 500,
    to: 1000,
    skyTop: '#8a5a33',
    skyBottom: '#5f3d22',
    ground: '#a67c52',
    groundDark: '#7d5a38',
    accent: '#d9a441',
    hazards: ['crate', 'hay', 'barrel', 'lantern'],
  },
  {
    name: 'Kitchen',
    from: 1000,
    to: 1500,
    skyTop: '#e8dcc8',
    skyBottom: '#cbb896',
    ground: '#b08954',
    groundDark: '#8a6a3e',
    accent: '#c0392b',
    hazards: ['oven', 'pots', 'knife', 'rollingpin'],
  },
];

export function stageAt(meters) {
  for (const s of STAGES) if (meters >= s.from && meters < s.to) return s;
  return STAGES[STAGES.length - 1];
}

export function speedAt(meters) {
  return Math.min(MAX_SPEED, BASE_SPEED + (meters / 100) * SPEED_PER_100M);
}
