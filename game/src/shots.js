// shots.js — stages the four screenshot scenes by actually playing the
// game: the autopilot runs the world forward until the scene's moment,
// then the renderer draws that exact state. Nothing here is faked.

import { createWorld, stepWorld, decideAutopilot } from './world.js';

const DT = 1 / 60;
const MAX_STEPS = 24000;

// Run the world forward with the autopilot until distance reaches the
// target, or the run ends. Returns the world at that moment.
export function simulateTo(distance, seed) {
  const world = createWorld(seed);
  let steps = 0;
  while (world.distance < distance && !world.over && steps < MAX_STEPS) {
    stepWorld(world, DT, decideAutopilot(world));
    steps++;
  }
  return world;
}

// Run with no input at all until the turkey is caught.
export function simulateCaught(seed) {
  const world = createWorld(seed);
  let steps = 0;
  const idle = { jump: false, slide: false, dash: false };
  while (!world.over && steps < MAX_STEPS) {
    stepWorld(world, DT, idle);
    steps++;
  }
  return world;
}

// stageShot('start' | 'play' | 'kitchen' | 'end', seed) returns
// { world, phase } ready to render.
export function stageShot(name, seed) {
  if (name === 'start') {
    return { world: createWorld(seed), phase: 'title' };
  }
  if (name === 'play') {
    return { world: simulateTo(272, seed), phase: 'playing' };
  }
  if (name === 'kitchen') {
    return { world: simulateTo(1084, seed), phase: 'playing' };
  }
  // 'end'
  return { world: simulateCaught(seed), phase: 'over' };
}

export const SHOT_NAMES = ['start', 'play', 'kitchen', 'end'];
