// world.js — the whole game simulation for Turkey Run. Pure logic: no
// DOM, no canvas, no audio here, so Node can import it and play full
// games headlessly. The browser (main.js) only renders this state.

import {
  VIEW_W,
  GROUND_Y,
  TURKEY_X,
  TURKEY_W,
  TURKEY_H,
  GRAVITY,
  JUMP_V,
  DOUBLE_JUMP_V,
  SLIDE_TIME,
  BASE_SPEED,
  MAX_SPEED,
  SPEED_PER_100M,
  PX_PER_METER,
  GOAL_M,
  GAP_START,
  GAP_MAX,
  GAP_DECAY_PER_S,
  GAP_HIT_LOSS,
  GAP_DASH_GAIN,
  GAP_NEAR_MISS_GAIN,
  DASH_COOLDOWN,
  START_LIVES,
  INVULN_TIME,
  CORN_POINTS,
  FEATHER_POINTS,
  STAGES,
  stageAt,
  speedAt,
} from './config.js';
import { makeRng, range, pick } from './random.js';

// Hitbox shapes per hazard type. y is the top edge; heights are chosen so
// a jump clears the tall ones and a slide passes under the hanging ones.
const HAZARDS = {
  fence: { w: 46, h: 64, kind: 'jump' },
  hay: { w: 70, h: 58, kind: 'jump' },
  puddle: { w: 110, h: 14, kind: 'jump' },
  scarecrow: { w: 54, h: 112, kind: 'jump' },
  crate: { w: 60, h: 60, kind: 'jump' },
  barrel: { w: 56, h: 66, kind: 'jump' },
  lantern: { w: 44, h: 96, kind: 'slide', hang: 44 },
  oven: { w: 92, h: 112, kind: 'jump' },
  pots: { w: 80, h: 72, kind: 'jump' },
  knife: { w: 46, h: 46, kind: 'knife' },
  rollingpin: { w: 92, h: 26, kind: 'jump', roll: 140 },
};

export function createWorld(seed) {
  return {
    seed,
    rng: makeRng(seed),
    time: 0,
    px: 0,
    distance: 0,
    speed: BASE_SPEED,
    score: 0,
    lives: START_LIVES,
    gap: GAP_START,
    over: null, // 'caught' | 'escaped'
    caughtReason: '',
    stage: STAGES[0],
    stageFlash: 0,
    turkey: {
      y: GROUND_Y, // feet position
      vy: 0,
      jumps: 0,
      sliding: false,
      slideT: 0,
      invuln: 0,
      dashCd: 0,
      dashT: 0,
      runCycle: 0,
    },
    obstacles: [],
    pickups: [],
    particles: [],
    spawnAcc: 0,
    nextGap: 420,
    pickupAcc: 0,
    nextPickupGap: 520,
  };
}

export function stageOf(world) {
  return stageAt(world.distance);
}

// The turkey's collision box. Sliding makes it low and long.
export function turkeyBox(world) {
  const t = world.turkey;
  if (t.sliding) {
    return { x: TURKEY_X + 4, y: t.y - 34, w: TURKEY_W - 6, h: 34 };
  }
  return { x: TURKEY_X + 10, y: t.y - TURKEY_H + 4, w: TURKEY_W - 20, h: TURKEY_H - 4 };
}

function obstacleBox(o) {
  if (o.type === 'lantern') {
    // Hangs from a chain: its bottom edge sits 44 px above the ground,
    // so a sliding turkey passes under it and a standing one does not.
    return { x: o.x, y: GROUND_Y - 140, w: o.w, h: 96 };
  }
  return { x: o.x, y: GROUND_Y - o.h, w: o.w, h: o.h };
}

// Position of a swinging knife's blade, a circle around the pivot.
export function knifeBlade(o, time) {
  const pivotY = 110;
  const len = 430;
  const angle = Math.sin(time * 1.6 + o.phase) * 0.6;
  return {
    x: o.x + o.w / 2 + Math.sin(angle) * len,
    y: pivotY + Math.cos(angle) * len,
    r: 30,
  };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function circleHitsBox(c, b) {
  const cx = Math.max(b.x, Math.min(c.x, b.x + b.w));
  const cy = Math.max(b.y, Math.min(c.y, b.y + b.h));
  const dx = c.x - cx;
  const dy = c.y - cy;
  return dx * dx + dy * dy < c.r * c.r;
}

function spawnObstacle(world) {
  const stage = stageOf(world);
  const type = pick(world.rng, stage.hazards);
  const def = HAZARDS[type];
  const o = {
    type,
    x: VIEW_W + 60,
    w: def.w,
    h: def.h,
    kind: def.kind,
    phase: range(world.rng, 0, Math.PI * 2),
    counted: false,
    hit: false,
  };
  world.obstacles.push(o);
  world.nextGap = range(world.rng, 380, 560);
  world.spawnAcc = 0;
}

function spawnPickup(world) {
  const roll = world.rng();
  let kind = 'corn';
  let y = GROUND_Y - 24;
  if (roll < 0.22) {
    kind = 'feather';
    y = GROUND_Y - 200;
  } else if (roll < 0.3) {
    kind = 'pie';
    y = GROUND_Y - 24;
  } else if (world.rng() < 0.35) {
    y = GROUND_Y - 130; // corn floating at jump height
  }
  world.pickups.push({ kind, x: VIEW_W + 60, y, r: kind === 'pie' ? 22 : 16, taken: false });
  world.nextPickupGap = range(world.rng, 480, 820);
  world.pickupAcc = 0;
}

function burst(world, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    world.particles.push({
      x,
      y,
      vx: range(world.rng, -120, 120),
      vy: range(world.rng, -220, -40),
      life: range(world.rng, 0.4, 0.9),
      color,
      size: range(world.rng, 3, 7),
    });
  }
  if (world.particles.length > 90) world.particles.splice(0, world.particles.length - 90);
}

function stumble(world, reason) {
  const t = world.turkey;
  if (t.invuln > 0) return;
  world.lives -= 1;
  world.gap = Math.max(0, world.gap - GAP_HIT_LOSS);
  t.invuln = INVULN_TIME;
  burst(world, TURKEY_X + 30, t.y - 40, '#e8a33d', 14);
  if (world.lives <= 0) {
    world.over = 'caught';
    world.caughtReason = 'Out of lives!';
  } else if (world.gap <= 0) {
    world.over = 'caught';
    world.caughtReason = 'The farmer caught up!';
  }
}

// One fixed step of the simulation. act carries this frame's edge input:
// { jump, slide, dash } — all booleans.
export function stepWorld(world, dt, act) {
  if (world.over) return;
  const t = world.turkey;
  world.time += dt;

  // --- input: jump / double jump / slide / dash
  const onGround = t.y >= GROUND_Y - 0.5;
  if (act.jump) {
    if (onGround) {
      t.vy = JUMP_V;
      t.jumps = 1;
      t.sliding = false;
      t.slideT = 0;
    } else if (t.jumps === 1) {
      t.vy = DOUBLE_JUMP_V;
      t.jumps = 2;
    }
  }
  if (act.slide && onGround && !t.sliding) {
    t.sliding = true;
    t.slideT = SLIDE_TIME;
  }
  if (act.dash && t.dashCd <= 0) {
    t.dashT = 0.35;
    t.dashCd = DASH_COOLDOWN;
    world.gap = Math.min(GAP_MAX, world.gap + GAP_DASH_GAIN);
  }

  // --- physics
  t.vy += GRAVITY * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) {
    t.y = GROUND_Y;
    t.vy = 0;
    t.jumps = 0;
  }
  if (t.sliding) {
    t.slideT -= dt;
    if (t.slideT <= 0) t.sliding = false;
  }
  if (t.invuln > 0) t.invuln -= dt;
  if (t.dashCd > 0) t.dashCd -= dt;
  if (t.dashT > 0) t.dashT -= dt;
  t.runCycle += dt * (onGround ? 11 : 4);

  // --- scrolling
  const dashBoost = t.dashT > 0 ? 230 : 0;
  world.speed = speedAt(world.distance) + dashBoost;
  const dx = world.speed * dt;
  world.px += dx;
  world.distance = world.px / PX_PER_METER;
  world.score += dx / PX_PER_METER;

  // The farmer gains slowly; dashing and clean clears push him back.
  world.gap = Math.max(0, world.gap - GAP_DECAY_PER_S * dt);

  // --- stage changes
  const stage = stageOf(world);
  if (stage !== world.stage) {
    world.stage = stage;
    world.stageFlash = 1.6;
  }
  if (world.stageFlash > 0) world.stageFlash -= dt;

  // --- spawning
  world.spawnAcc += dx;
  if (world.spawnAcc >= world.nextGap) spawnObstacle(world);
  world.pickupAcc += dx;
  if (world.pickupAcc >= world.nextPickupGap) spawnPickup(world);

  // --- obstacles move, collide, get counted
  const tb = turkeyBox(world);
  for (const o of world.obstacles) {
    o.x -= dx + (HAZARDS[o.type].roll || 0) * dt;
    if (o.counted || o.hit) continue;
    if (o.x + o.w < TURKEY_X - 4) {
      // Cleared without a hit: a near miss pushes the farmer back.
      o.counted = true;
      world.gap = Math.min(GAP_MAX, world.gap + GAP_NEAR_MISS_GAIN);
      continue;
    }
    let hit = false;
    if (o.type === 'knife') {
      hit = circleHitsBox(knifeBlade(o, world.time), tb);
    } else {
      hit = boxesOverlap(obstacleBox(o), tb);
    }
    if (hit) {
      o.hit = true;
      stumble(world, o.type);
      if (world.over) return;
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);

  // --- pickups
  for (const p of world.pickups) {
    p.x -= dx;
    if (p.taken) continue;
    const ddx = p.x - (TURKEY_X + TURKEY_W / 2);
    const ddy = p.y - (t.y - 34);
    if (ddx * ddx + ddy * ddy < (p.r + 34) * (p.r + 34)) {
      p.taken = true;
      if (p.kind === 'corn') {
        world.score += CORN_POINTS;
        burst(world, p.x, p.y, '#f2c230', 8);
      } else if (p.kind === 'feather') {
        world.score += FEATHER_POINTS;
        burst(world, p.x, p.y, '#e8a33d', 10);
      } else if (p.kind === 'pie') {
        world.lives = Math.min(5, world.lives + 1);
        burst(world, p.x, p.y, '#c0392b', 12);
      }
    }
  }
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -40);

  // --- particles
  for (const pt of world.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 900 * dt;
    pt.life -= dt;
  }
  world.particles = world.particles.filter((pt) => pt.life > 0);

  // --- win / lose
  if (world.distance >= GOAL_M) {
    world.over = 'escaped';
  } else if (world.gap <= 0) {
    world.over = 'caught';
    world.caughtReason = 'The farmer caught up!';
  }
}

// A simple autopilot for screenshots and headless play-tests: jump the
// low and tall hazards, slide under the hanging ones, time the knife,
// dash when the farmer gets close. The jump is timed so the obstacle
// arrives about 0.2 s into the jump, and a double jump fires only when
// the turkey would otherwise drop below the hazard before it has passed.
export function decideAutopilot(world) {
  const t = world.turkey;
  const onGround = t.y >= GROUND_Y - 0.5;
  let near = null;
  for (const o of world.obstacles) {
    // Only hazards whose tail has not passed the turkey's front can
    // still hit it; a passed one must not steer the autopilot.
    if (o.x + o.w > TURKEY_X + 10 && o.x < TURKEY_X + 380) {
      if (!near || o.x < near.x) near = o;
    }
  }
  if (!near) {
    if (world.gap < 45 && t.dashCd <= 0) return { jump: false, slide: false, dash: true };
    return { jump: false, slide: false, dash: false };
  }
  const d = near.x - TURKEY_X;
  const closing = world.speed + (HAZARDS[near.type].roll || 0);

  // Airborne over a jumpable hazard: hop again only once the current
  // jump has peaked (vy near zero or falling), only if the hazard
  // arrives before the turkey lands (otherwise it lands and jumps again
  // from the ground), and only if this jump cannot carry the turkey
  // over it. Tall hazards (h >= 100) get a hop at the apex regardless:
  // a single jump's high phase is only just longer than their transit,
  // so the double jump is what buys the margin. Judging this while
  // still rising is wrong: the feet are below the hazard then by
  // definition, and hopping then only burns the double jump.
  // (feet height follows feetH - vy*t - 1200*t^2, since vy is negative
  // while rising; the descending root of that is the drop time.)
  if (!onGround && t.jumps === 1 && near.kind === 'jump' && t.vy >= -150) {
    const feetH = GROUND_Y - t.y;
    const h = near.h;
    const tLand = (-t.vy + Math.sqrt(t.vy * t.vy + 4800 * feetH)) / 2400;
    const tArrive = (d - 64) / closing;
    if (tArrive < tLand) {
      if (near.h >= 100) return { jump: true, slide: false, dash: false };
      const maxFeetH = feetH + (t.vy < 0 ? (t.vy * t.vy) / 4800 : 0);
      if (maxFeetH <= h) return { jump: true, slide: false, dash: false };
      const disc = t.vy * t.vy + 4800 * (feetH - h);
      const tDrop = (-t.vy + Math.sqrt(Math.max(0, disc))) / 2400;
      const tClear = (d + near.w - 10) / closing;
      if (tDrop <= tClear + 0.03) return { jump: true, slide: false, dash: false };
    }
  }

  if (near.type === 'knife') {
    // A swinging knife never reaches a turkey on the ground: its blade
    // hangs above head height. Just run through it — sliding or jumping
    // for it only gets in the way of the next hazard.
    // (No action.)
  } else if (near.type === 'lantern') {
    // Slide: start late enough that the 0.55 s slide still covers the
    // hazard's whole transit, early enough to be down before it arrives.
    if (onGround && d < 40 + world.speed * 0.25) {
      return { jump: false, slide: true, dash: false };
    }
  } else {
    // Jump so the hazard arrives about 0.16 s into the jump. Tall
    // hazards get 0.25 s instead: the turkey must already be above their
    // top when their front edge arrives, and the apex double jump covers
    // the tail — jumping tall hazards late clips their front corner.
    const lead = near.h >= 100 ? 0.25 : 0.16;
    if (onGround && d < 64 + closing * lead) return { jump: true, slide: false, dash: false };
  }
  if (world.gap < 45 && t.dashCd <= 0) return { jump: false, slide: false, dash: true };
  return { jump: false, slide: false, dash: false };
}
