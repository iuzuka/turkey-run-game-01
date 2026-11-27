// main.js — the browser entry for Turkey Run. It owns the canvas, the
// game loop and the title/playing/over phases, and hands every decision
// to the world module.

import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, stepWorld } from './world.js';
import { renderWorld } from './render.js';
import { createInput, bindInput, clearInputEdges } from './input.js';
import {
  createAudio,
  ensureAudio,
  playJumpSound,
  playDoubleJumpSound,
  playPickupSound,
  playFeatherSound,
  playHitSound,
  playDashSound,
  playCaughtSound,
  playWinSound,
} from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const input = createInput();
bindInput(window, input);
const audio = createAudio();

function seedFromUrl() {
  return Number.isFinite(seed) ? seed : 7;
}

if (shot) {
  // Screenshot mode: stage the scene synchronously and render one frame.
  // The page is then static, so a headless screenshot captures it.
  const staged = stageShot(shot, seedFromUrl());
  renderWorld(ctx, staged.world, staged.phase);
  document.title = 'shot-ready';
} else {
  // Interactive game.
  let world = createWorld(seedFromUrl());
  let phase = 'title';
  let lastScore = 0;
  let lastLives = world.lives;
  let lastGap = world.gap;
  let lastTime = performance.now();

  function startRun() {
    world = createWorld(seedFromUrl());
    phase = 'playing';
    lastScore = 0;
    lastLives = world.lives;
    lastGap = world.gap;
    ensureAudio(audio, window);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (input.mutePressed) {
      audio.muted = !audio.muted;
    }

    if (phase === 'title') {
      world.time += dt;
      if (input.anyPressed) startRun();
    } else if (phase === 'playing') {
      const act = {
        jump: input.jumpPressed,
        slide: input.slidePressed,
        dash: input.dashPressed,
      };
      if (act.jump) {
        if (world.turkey.y >= 679.5) playJumpSound(audio);
        else if (world.turkey.jumps === 1) playDoubleJumpSound(audio);
      }
      if (act.dash) playDashSound(audio);
      const scoreBefore = world.score;
      stepWorld(world, dt, act);
      if (world.score > scoreBefore + 1 && world.score - Math.floor(world.score) < 1) {
        // A pickup landed (score jumps by 10, 50 or a life) — chirp once.
        if (Math.floor(world.score) - Math.floor(scoreBefore) >= 50) playFeatherSound(audio);
        else if (Math.floor(world.score) - Math.floor(scoreBefore) >= 10) playPickupSound(audio);
      }
      if (world.lives < lastLives) playHitSound(audio);
      if (world.over === 'caught') playCaughtSound(audio);
      if (world.over === 'escaped') playWinSound(audio);
      if (world.over) phase = 'over';
      lastScore = world.score;
      lastLives = world.lives;
      lastGap = world.gap;
    } else if (phase === 'over') {
      world.time += dt;
      if (input.anyPressed) startRun();
    }

    renderWorld(ctx, world, phase);
    clearInputEdges(input);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
