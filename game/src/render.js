// render.js — every pixel of Turkey Run is drawn here with canvas
// shapes. No images, no fonts from the network: just the game's own art.

import { VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, TURKEY_W, TURKEY_H, GOAL_M } from './config.js';
import { knifeBlade } from './world.js';

function sky(ctx, stage) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.62, stage.skyBottom);
  g.addColorStop(0.621, stage.ground);
  g.addColorStop(1, stage.groundDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawSun(ctx, time) {
  const x = 1080;
  const y = 110 + Math.sin(time * 0.1) * 6;
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(x, y, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(x, y, 74, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds(ctx, px) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  const clouds = [120, 420, 760, 1010];
  for (let i = 0; i < clouds.length; i++) {
    const x = ((clouds[i] - px * 0.08) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 130;
    const y = 70 + i * 34;
    ctx.beginPath();
    ctx.ellipse(x, y, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 40, y + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 42, y + 8, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, stage, px) {
  ctx.fillStyle = stage.groundDark;
  for (let i = 0; i < 3; i++) {
    const x = ((i * 560 - px * 0.25) % (VIEW_W + 560) + VIEW_W + 560) % (VIEW_W + 560) - 280;
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 4, 340, 90, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, stage, px) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  // Scuff marks rushing past sell the speed.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const x = ((i * 173 - px) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
    const y = GROUND_Y + 26 + ((i * 53) % 90);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 26, y);
    ctx.stroke();
  }
  if (stage.name === 'Kitchen') {
    // Checkered kitchen tiles on the floor.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    for (let x = -((px / 2) % 96); x < VIEW_W; x += 96) {
      for (let y = GROUND_Y + 12; y < VIEW_H; y += 56) {
        if (((x / 96 + y / 56) | 0) % 2 === 0) ctx.fillRect(x, y, 48, 28);
      }
    }
  }
}

function drawScenery(ctx, world) {
  const stage = world.stage;
  const px = world.px;
  if (stage.name === 'Farmyard') {
    // A fence line and a red barn in the distance.
    ctx.fillStyle = '#a34d2d';
    const bx = ((900 - px * 0.3) % (VIEW_W + 700) + VIEW_W + 700) % (VIEW_W + 700) - 350;
    ctx.fillRect(bx, GROUND_Y - 150, 190, 150);
    ctx.fillStyle = '#7e3a20';
    ctx.beginPath();
    ctx.moveTo(bx - 14, GROUND_Y - 150);
    ctx.lineTo(bx + 95, GROUND_Y - 215);
    ctx.lineTo(bx + 204, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(bx + 70, GROUND_Y - 90, 50, 90);
  } else if (stage.name === 'Barn') {
    // Barn posts and hanging lanterns.
    ctx.fillStyle = '#6b4423';
    for (let i = 0; i < 5; i++) {
      const x = ((i * 300 - px * 0.5) % (VIEW_W + 300) + VIEW_W + 300) % (VIEW_W + 300) - 150;
      ctx.fillRect(x, 180, 26, GROUND_Y - 180);
    }
    ctx.fillStyle = '#ffd27a';
    for (let i = 0; i < 3; i++) {
      const x = ((i * 430 + 90 - px * 0.5) % (VIEW_W + 430) + VIEW_W + 430) % (VIEW_W + 430) - 215;
      ctx.beginPath();
      ctx.arc(x, 240, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Kitchen: a window with a pie cooling, and a shelf of pots.
    ctx.fillStyle = '#fff8e6';
    ctx.fillRect(90, 120, 210, 150);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(90, 120, 210, 12);
    ctx.fillRect(90, 258, 210, 12);
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(195, 250, 62, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(980, 150, 220, 16);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#5d6d7e', '#7d5a38', '#95a5a6'][i];
      ctx.beginPath();
      ctx.arc(1020 + i * 70, 138, 20, Math.PI, 0);
      ctx.fill();
    }
  }
}

function drawTurkey(ctx, world) {
  const t = world.turkey;
  const x = TURKEY_X + TURKEY_W / 2;
  const feetY = t.y;
  const blink = t.invuln > 0 && Math.floor(world.time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const slide = t.sliding;
  const bodyY = feetY - (slide ? 26 : 44);
  const legSwing = Math.sin(t.runCycle) * (t.y >= GROUND_Y - 0.5 ? 10 : 2);

  // Tail feathers.
  ctx.fillStyle = '#c96a1e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(x - 26, bodyY + 4);
    ctx.rotate(i * 0.28 - 0.1);
    ctx.beginPath();
    ctx.ellipse(-16, -8, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(x, bodyY, slide ? 40 : 32, slide ? 16 : 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(x - 4, bodyY + 2, 18, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 22, bodyY - 8);
  ctx.quadraticCurveTo(x + 34, bodyY - 26, x + 30, bodyY - 38);
  ctx.stroke();
  ctx.fillStyle = '#a66a35';
  ctx.beginPath();
  ctx.arc(x + 30, bodyY - 42, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak and wattle.
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(x + 40, bodyY - 44);
  ctx.lineTo(x + 56, bodyY - 39);
  ctx.lineTo(x + 40, bodyY - 35);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(x + 36, bodyY - 30, 5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(x + 33, bodyY - 46, 3, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 8, bodyY + 18);
  ctx.lineTo(x - 8 + legSwing, feetY);
  ctx.moveTo(x + 8, bodyY + 18);
  ctx.lineTo(x + 8 - legSwing, feetY);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, world) {
  // The farmer runs behind the turkey; the gap bar says how close he is.
  const gap = world.gap;
  const x = TURKEY_X - 56 - gap * 1.55;
  if (x < -90) return;
  const feetY = GROUND_Y;
  const swing = Math.sin(world.time * 11) * 12;
  // Legs.
  ctx.strokeStyle = '#2c4a7a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 4, feetY - 52);
  ctx.lineTo(x - 4 + swing, feetY);
  ctx.moveTo(x + 10, feetY - 52);
  ctx.lineTo(x + 10 - swing, feetY);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x - 16, feetY - 108, 40, 58);
  ctx.fillStyle = '#2c4a7a';
  ctx.fillRect(x - 14, feetY - 62, 36, 62);
  // Reaching arms.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 18, feetY - 96);
  ctx.lineTo(x + 46, feetY - 88 + swing * 0.4);
  ctx.moveTo(x + 18, feetY - 84);
  ctx.lineTo(x + 44, feetY - 70 - swing * 0.4);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + 4, feetY - 122, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(x + 4, feetY - 132, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 8, feetY - 148, 24, 16);
  // Angry eyes.
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(x + 10, feetY - 126, 4, 4);
}

function drawObstacle(ctx, world, o) {
  const gy = GROUND_Y;
  if (o.type === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(o.x, gy - 64, 8, 64);
    ctx.fillRect(o.x + 38, gy - 64, 8, 64);
    ctx.fillRect(o.x - 4, gy - 58, 54, 8);
    ctx.fillRect(o.x - 4, gy - 34, 54, 8);
  } else if (o.type === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(o.x + 35, gy - 26, 32, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#b4762a';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + 35 + i * 18, gy - 52);
      ctx.lineTo(o.x + 35 + i * 18, gy - 8);
      ctx.stroke();
    }
  } else if (o.type === 'puddle') {
    ctx.fillStyle = '#5dade2';
    ctx.beginPath();
    ctx.ellipse(o.x + 55, gy - 7, 55, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(o.x + 40, gy - 9, 22, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.type === 'scarecrow') {
    ctx.strokeStyle = '#6e4520';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(o.x + 27, gy);
    ctx.lineTo(o.x + 27, gy - 112);
    ctx.moveTo(o.x + 2, gy - 88);
    ctx.lineTo(o.x + 52, gy - 88);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(o.x + 6, gy - 104, 42, 34);
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.arc(o.x + 27, gy - 118, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.moveTo(o.x + 8, gy - 126);
    ctx.lineTo(o.x + 46, gy - 126);
    ctx.lineTo(o.x + 27, gy - 140);
    ctx.closePath();
    ctx.fill();
  } else if (o.type === 'crate') {
    ctx.fillStyle = '#a67c52';
    ctx.fillRect(o.x, gy - 60, 60, 60);
    ctx.strokeStyle = '#7d5a38';
    ctx.lineWidth = 3;
    ctx.strokeRect(o.x + 2, gy - 58, 56, 56);
    ctx.beginPath();
    ctx.moveTo(o.x, gy - 60);
    ctx.lineTo(o.x + 60, gy);
    ctx.moveTo(o.x + 60, gy - 60);
    ctx.lineTo(o.x, gy);
    ctx.stroke();
  } else if (o.type === 'barrel') {
    ctx.fillStyle = '#7d5a38';
    ctx.beginPath();
    ctx.ellipse(o.x + 28, gy - 33, 28, 33, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(o.x + 28, gy - 50, 24, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(o.x + 28, gy - 16, 24, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (o.type === 'lantern') {
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(o.x + 22, 180);
    ctx.lineTo(o.x + 22, gy - 140);
    ctx.stroke();
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(o.x, gy - 140, 44, 96);
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(o.x + 8, gy - 128, 28, 72);
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(o.x - 4, gy - 148, 52, 10);
    ctx.fillRect(o.x - 4, gy - 52, 52, 10);
  } else if (o.type === 'oven') {
    ctx.fillStyle = '#5d6d7e';
    ctx.fillRect(o.x, gy - 112, 92, 112);
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(o.x + 14, gy - 92, 64, 52);
    ctx.fillStyle = '#ff6b35';
    ctx.beginPath();
    ctx.arc(o.x + 46, gy - 66, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(o.x + 46, gy - 66, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#95a5a6';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(o.x + 22 + i * 24, gy - 18, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (o.type === 'pots') {
    ctx.fillStyle = '#5d6d7e';
    ctx.beginPath();
    ctx.arc(o.x + 40, gy - 18, 40, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#7f8c8d';
    ctx.beginPath();
    ctx.arc(o.x + 40, gy - 48, 30, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#95a5a6';
    ctx.beginPath();
    ctx.arc(o.x + 40, gy - 68, 20, Math.PI, 0);
    ctx.fill();
  } else if (o.type === 'knife') {
    const blade = knifeBlade(o, world.time);
    const pivotX = o.x + o.w / 2;
    ctx.strokeStyle = '#7f8c8d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pivotX, 110);
    ctx.lineTo(blade.x, blade.y);
    ctx.stroke();
    ctx.save();
    ctx.translate(blade.x, blade.y);
    ctx.rotate(Math.atan2(blade.y - 110, blade.x - pivotX) + Math.PI / 2);
    ctx.fillStyle = '#dfe6e9';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(12, 10);
    ctx.lineTo(0, 30);
    ctx.lineTo(-12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(-7, -52, 14, 22);
    ctx.restore();
  } else if (o.type === 'rollingpin') {
    ctx.save();
    ctx.translate(o.x + 46, gy - 13);
    ctx.rotate(world.time * 6);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(-46, -11, 92, 22);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-58, -6, 14, 12);
    ctx.fillRect(44, -6, 14, 12);
    ctx.restore();
  }
}

function drawPickup(ctx, p) {
  const bob = Math.sin(p.x * 0.05) * 4;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, 12, 18, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fae4c';
    ctx.beginPath();
    ctx.moveTo(p.x - 4, p.y + bob - 14);
    ctx.lineTo(p.x - 14, p.y + bob - 26);
    ctx.lineTo(p.x + 2, p.y + bob - 18);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === 'feather') {
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, 9, 20, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, 4, 14, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Pie: a whole pie, worth a life.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(p.x, p.y + bob, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.arc(p.x, p.y + bob, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(p.x, p.y + bob, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawParticles(ctx, world) {
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
  ctx.fillRect(16, 14, 330, 92);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${Math.floor(world.score)}`, 30, 46);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`${Math.floor(world.distance)} m  ·  ${world.stage.name}`, 30, 76);
  ctx.fillText(`Goal ${GOAL_M} m`, 30, 98);
  // Lives as little turkey heads.
  for (let i = 0; i < world.lives; i++) {
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.arc(376 + i * 34, 40, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(376 + i * 34, 40, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Farmer gap bar.
  const bx = VIEW_W - 320;
  ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
  ctx.fillRect(bx - 14, 14, 306, 56);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('FARMER', bx, 36);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(bx + 76, 24, 200, 16);
  ctx.fillStyle = world.gap < 25 ? '#e74c3c' : '#7fae4c';
  ctx.fillRect(bx + 76, 24, 200 * (world.gap / 100), 16);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('dash: Shift — slide: ↓ — jump: Space', bx, 60);
  if (world.stageFlash > 0) {
    ctx.globalAlpha = Math.min(1, world.stageFlash);
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.stage.name.toUpperCase(), VIEW_W / 2, 190);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(30, 18, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', VIEW_W / 2, 210);
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('Escape the Thanksgiving Dinner', VIEW_W / 2, 262);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The farmer is coming. Run 1500 m through the farmyard,', VIEW_W / 2, 340);
  ctx.fillText('the barn and the kitchen — and do not end up in the oven.', VIEW_W / 2, 372);
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('SPACE jump (twice)  ·  ↓ slide  ·  SHIFT dash', VIEW_W / 2, 440);
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 30px Georgia, serif';
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) ctx.fillText('Press SPACE to run!', VIEW_W / 2, 510);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 248, 230, 0.8)';
  ctx.fillText('Corn +10 · Golden feather +50 · Pie +1 life', VIEW_W / 2, 560);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world) {
  const escaped = world.over === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.5)' : 'rgba(60, 10, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 260);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '26px Georgia, serif';
  if (escaped) {
    ctx.fillText('The turkey made it through the forest gate.', VIEW_W / 2, 320);
    ctx.fillText('Thanksgiving is cancelled — for this bird.', VIEW_W / 2, 356);
  } else {
    ctx.fillText(world.caughtReason || 'The farmer caught up!', VIEW_W / 2, 320);
    ctx.fillText('The oven was already warm.', VIEW_W / 2, 356);
  }
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(`Score ${Math.floor(world.score)}  ·  ${Math.floor(world.distance)} m`, VIEW_W / 2, 430);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#f2c230';
    ctx.fillText('Press SPACE to run again', VIEW_W / 2, 500);
  }
  ctx.textAlign = 'left';
}

// phase: 'title' | 'playing' | 'over'
export function renderWorld(ctx, world, phase) {
  sky(ctx, world.stage);
  drawSun(ctx, world.time);
  drawClouds(ctx, world.px);
  drawHills(ctx, world.stage, world.px);
  drawScenery(ctx, world);
  drawGround(ctx, world.stage, world.px);
  for (const p of world.pickups) drawPickup(ctx, p);
  for (const o of world.obstacles) drawObstacle(ctx, world, o);
  drawParticles(ctx, world);
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  if (phase !== 'title') drawHud(ctx, world);
  if (phase === 'title') drawTitle(ctx, world);
  if (phase === 'over') drawEnd(ctx, world);
}
