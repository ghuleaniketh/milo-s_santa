import Phaser from 'phaser';

function makeCanvas(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, w, h);
  draw(ctx, w, h);
  tex.refresh();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawMilo(
  ctx: CanvasRenderingContext2D,
  pose: 'idle' | 'run1' | 'run2' | 'jump' | 'glide'
): void {
  const bob = pose === 'run1' ? -2 : pose === 'run2' ? 1 : pose === 'jump' ? -3 : 0;
  const legL = pose === 'run1' ? -6 : pose === 'run2' ? 7 : pose === 'jump' ? -4 : 0;
  const legR = pose === 'run1' ? 7 : pose === 'run2' ? -6 : pose === 'jump' ? 5 : 0;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Paper plane wing behind/above when gliding
  if (pose === 'glide') {
    ctx.fillStyle = '#f7ebd2';
    ctx.strokeStyle = '#6f5138';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 18);
    ctx.lineTo(62, 6);
    ctx.lineTo(36, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e3cfab';
    ctx.beginPath();
    ctx.moveTo(4, 18);
    ctx.lineTo(62, 6);
    ctx.lineTo(28, 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c83546';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(22, 19);
    ctx.lineTo(44, 13);
    ctx.stroke();
  }

  // Flowing crimson scarf tail
  ctx.fillStyle = '#c83546';
  ctx.strokeStyle = '#5c141d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, 34 + bob);
  const tailY = pose === 'jump' || pose === 'glide' ? 40 : pose === 'run1' ? 36 : 42;
  ctx.quadraticCurveTo(11, 31 + bob, 4, tailY + bob);
  ctx.lineTo(7, tailY + 9 + bob);
  ctx.quadraticCurveTo(15, 42 + bob, 26, 40 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Scarf gold fringe
  ctx.strokeStyle = '#ffcf70';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(5, tailY + 2 + bob);
  ctx.lineTo(3, tailY + 5 + bob);
  ctx.moveTo(7, tailY + 7 + bob);
  ctx.lineTo(5, tailY + 10 + bob);
  ctx.stroke();

  // Boots & legs
  ctx.fillStyle = '#3b2418';
  ctx.strokeStyle = '#1f120b';
  ctx.lineWidth = 2;
  roundRect(ctx, 21 + legL, 54, 10, 12, 4);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, 32 + legR, 54, 10, 12, 4);
  ctx.fill();
  ctx.stroke();

  // Winter coat torso
  ctx.fillStyle = '#243e66';
  ctx.strokeStyle = '#101d33';
  ctx.lineWidth = 2;
  roundRect(ctx, 18, 32 + bob, 28, 25, 9);
  ctx.fill();
  ctx.stroke();

  // Cream fur coat trim
  ctx.fillStyle = '#f4ede1';
  roundRect(ctx, 16, 51 + bob, 32, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Crimson Mailbag on side
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, 34 + bob);
  ctx.lineTo(38, 50 + bob);
  ctx.stroke();
  ctx.fillStyle = '#c83546';
  ctx.strokeStyle = '#5c141d';
  ctx.lineWidth = 2;
  roundRect(ctx, 15, 42 + bob, 14, 12, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffcf70';
  ctx.fillRect(20, 46 + bob, 4, 3);

  // Scarf collar
  ctx.fillStyle = '#d93848';
  ctx.strokeStyle = '#5c141d';
  ctx.lineWidth = 2;
  roundRect(ctx, 19, 29 + bob, 26, 8, 4);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#ffdfc4';
  ctx.strokeStyle = '#5a3a29';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(32, 22 + bob, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(232, 102, 114, 0.55)';
  ctx.beginPath();
  ctx.ellipse(27, 25 + bob, 3, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(39, 25 + bob, 3, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & smile
  ctx.fillStyle = '#1f1616';
  ctx.beginPath();
  ctx.arc(30, 21 + bob, 1.9, 0, Math.PI * 2);
  ctx.arc(37, 21 + bob, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a29';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(33.5, 24.5 + bob, 3.2, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Beanie hat
  ctx.fillStyle = '#c83546';
  ctx.strokeStyle = '#5c141d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(32, 16 + bob, 13, Math.PI, 0);
  ctx.lineTo(45, 19 + bob);
  ctx.lineTo(19, 19 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hat brim + pom-pom
  ctx.fillStyle = '#f7ebd2';
  roundRect(ctx, 18, 13 + bob, 28, 6, 3);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(31, 4 + bob, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function generateAllTextures(scene: Phaser.Scene): void {
  // Milo poses (64x68)
  (['idle', 'run1', 'run2', 'jump', 'glide'] as const).forEach((pose) => {
    makeCanvas(scene, `milo_${pose}`, 64, 68, (ctx) => drawMilo(ctx, pose));
  });

  // Dasher the reindeer (76x76)
  makeCanvas(scene, 'dasher', 76, 76, (ctx) => {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Antlers
    ctx.strokeStyle = '#4a311e';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(42, 22);
    ctx.lineTo(36, 6);
    ctx.moveTo(39, 13);
    ctx.lineTo(30, 10);
    ctx.moveTo(50, 21);
    ctx.lineTo(58, 5);
    ctx.moveTo(54, 12);
    ctx.lineTo(64, 11);
    ctx.stroke();

    // Legs
    ctx.fillStyle = '#754728';
    ctx.strokeStyle = '#331d10';
    ctx.lineWidth = 2;
    [22, 30, 42, 49].forEach((lx) => {
      roundRect(ctx, lx, 52, 6, 18, 3);
      ctx.fill();
      ctx.stroke();
    });

    // Body
    ctx.fillStyle = '#9c633a';
    roundRect(ctx, 16, 36, 40, 22, 11);
    ctx.fill();
    ctx.stroke();

    // Cozy tail
    ctx.fillStyle = '#f4ede1';
    ctx.beginPath();
    ctx.arc(14, 42, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck & head
    ctx.fillStyle = '#9c633a';
    roundRect(ctx, 41, 20, 15, 22, 7);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(54, 24, 13, 9.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snout & nose
    ctx.fillStyle = '#cfa07a';
    ctx.beginPath();
    ctx.ellipse(63, 27, 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d1c16';
    ctx.beginPath();
    ctx.arc(66, 25, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(54, 22, 2, 0, Math.PI * 2);
    ctx.fill();

    // Festive collar & gold jingle bell
    ctx.fillStyle = '#c83546';
    roundRect(ctx, 39, 34, 20, 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.arc(55, 42, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Workshop elf (54x62)
  (['elf', 'elf_tied'] as const).forEach((key) => {
    makeCanvas(scene, key, 54, 62, (ctx) => {
      const tied = key === 'elf_tied';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.fillStyle = '#1f6e55';
      ctx.strokeStyle = '#0e3629';
      roundRect(ctx, 15, 30, 24, 22, 8);
      ctx.fill();
      ctx.stroke();
      // Boots
      ctx.fillStyle = '#3a2216';
      roundRect(ctx, 17, 50, 9, 10, 4);
      ctx.fill();
      roundRect(ctx, 29, 50, 9, 10, 4);
      ctx.fill();
      // Gift ribbon wrap if tied!
      if (tied) {
        ctx.fillStyle = '#d93848';
        ctx.fillRect(14, 38, 26, 5);
        ctx.fillRect(24, 30, 5, 22);
        ctx.beginPath();
        ctx.ellipse(20, 38, 6, 4, -0.4, 0, Math.PI * 2);
        ctx.ellipse(34, 38, 6, 4, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5c141d';
        ctx.stroke();
      }
      // Head
      ctx.fillStyle = '#ffdfc4';
      ctx.strokeStyle = '#5a3a29';
      ctx.beginPath();
      ctx.arc(27, 22, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1f1616';
      ctx.beginPath();
      ctx.arc(23, 21, 1.8, 0, Math.PI * 2);
      ctx.arc(31, 21, 1.8, 0, Math.PI * 2);
      ctx.fill();
      // Pointy green hat
      ctx.fillStyle = '#258a69';
      ctx.strokeStyle = '#0e3629';
      ctx.beginPath();
      ctx.moveTo(15, 16);
      ctx.lineTo(28, 2);
      ctx.lineTo(39, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffcf70';
      ctx.beginPath();
      ctx.arc(28, 3, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  // Santa sipping cocoa (76x84)
  makeCanvas(scene, 'santa', 76, 84, (ctx) => {
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    // Cozy chair back
    ctx.fillStyle = '#5c3322';
    ctx.strokeStyle = '#2e170f';
    roundRect(ctx, 8, 26, 60, 48, 12);
    ctx.fill();
    ctx.stroke();
    // Red coat
    ctx.fillStyle = '#c83546';
    ctx.strokeStyle = '#5c141d';
    roundRect(ctx, 18, 36, 40, 38, 16);
    ctx.fill();
    ctx.stroke();
    // Belt
    ctx.fillStyle = '#261d1d';
    ctx.fillRect(18, 56, 40, 8);
    ctx.fillStyle = '#ffcf70';
    roundRect(ctx, 32, 54, 12, 12, 2);
    ctx.fill();
    // Head
    ctx.fillStyle = '#ffdcc4';
    ctx.strokeStyle = '#633c2a';
    ctx.beginPath();
    ctx.arc(38, 26, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Beard
    ctx.fillStyle = '#f8f5f0';
    ctx.strokeStyle = '#b9b2a8';
    ctx.beginPath();
    ctx.arc(38, 34, 14, 0, Math.PI);
    ctx.quadraticCurveTo(38, 54, 24, 34);
    ctx.fill();
    ctx.stroke();
    // Eyes
    ctx.fillStyle = '#261d1d';
    ctx.beginPath();
    ctx.arc(33, 24, 2, 0, Math.PI * 2);
    ctx.arc(43, 24, 2, 0, Math.PI * 2);
    ctx.fill();
    // Hat
    ctx.fillStyle = '#c83546';
    ctx.strokeStyle = '#5c141d';
    ctx.beginPath();
    ctx.moveTo(24, 20);
    ctx.quadraticCurveTo(38, 2, 56, 18);
    ctx.lineTo(50, 22);
    ctx.lineTo(24, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8f5f0';
    roundRect(ctx, 23, 17, 30, 6, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(57, 19, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Cocoa mug!
    ctx.fillStyle = '#f7ebd2';
    ctx.strokeStyle = '#4a2d1b';
    roundRect(ctx, 48, 42, 12, 12, 3);
    ctx.fill();
    ctx.stroke();
  });

  // Postmaster Pip Boss (84x92)
  makeCanvas(scene, 'pip', 84, 92, (ctx) => {
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    // Feet
    ctx.fillStyle = '#f4a261';
    ctx.strokeStyle = '#7f3f11';
    ctx.beginPath();
    ctx.ellipse(30, 82, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.ellipse(54, 82, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Plump penguin body
    ctx.fillStyle = '#223044';
    ctx.strokeStyle = '#0f1722';
    ctx.beginPath();
    ctx.ellipse(42, 54, 26, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Belly
    ctx.fillStyle = '#f4f9ff';
    ctx.beginPath();
    ctx.ellipse(42, 58, 17, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Flippers
    ctx.fillStyle = '#1b2838';
    ctx.beginPath();
    ctx.ellipse(14, 52, 7, 17, 0.35, 0, Math.PI * 2);
    ctx.ellipse(70, 52, 7, 17, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Crimson postal scarf
    ctx.fillStyle = '#c83546';
    roundRect(ctx, 22, 37, 40, 8, 4);
    ctx.fill();
    ctx.strokeStyle = '#5c141d';
    ctx.stroke();
    // Head
    ctx.fillStyle = '#223044';
    ctx.strokeStyle = '#0f1722';
    ctx.beginPath();
    ctx.arc(42, 28, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Golden cheek marks
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.ellipse(29, 31, 4.5, 6, -0.2, 0, Math.PI * 2);
    ctx.ellipse(55, 31, 4.5, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Brass spectacles
    ctx.strokeStyle = '#ffcf70';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(35, 27, 5.5, 0, Math.PI * 2);
    ctx.arc(49, 27, 5.5, 0, Math.PI * 2);
    ctx.moveTo(40.5, 27);
    ctx.lineTo(43.5, 27);
    ctx.stroke();
    ctx.fillStyle = '#0f1722';
    ctx.beginPath();
    ctx.arc(35, 27, 2.2, 0, Math.PI * 2);
    ctx.arc(49, 27, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Beak
    ctx.fillStyle = '#f4a261';
    ctx.strokeStyle = '#7f3f11';
    ctx.beginPath();
    ctx.moveTo(37, 32);
    ctx.lineTo(47, 32);
    ctx.lineTo(42, 41);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Oversized Postmaster Cap
    ctx.fillStyle = '#c83546';
    ctx.strokeStyle = '#5c141d';
    roundRect(ctx, 21, 6, 42, 14, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1b2838';
    roundRect(ctx, 20, 16, 44, 5, 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.arc(42, 12, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Penguin clerk enemy (44x52)
  makeCanvas(scene, 'penguin_clerk', 44, 52, (ctx) => {
    ctx.lineWidth = 2;
    ctx.fillStyle = '#f4a261';
    ctx.beginPath();
    ctx.ellipse(16, 47, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(28, 47, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#223044';
    ctx.strokeStyle = '#0f1722';
    ctx.beginPath();
    ctx.ellipse(22, 30, 14, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4f9ff';
    ctx.beginPath();
    ctx.ellipse(22, 32, 9.5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tiny stamp cap
    ctx.fillStyle = '#c83546';
    roundRect(ctx, 11, 8, 22, 8, 3);
    ctx.fill();
    ctx.stroke();
    // Eyes + stern brows
    ctx.fillStyle = '#0f1722';
    ctx.beginPath();
    ctx.arc(17, 21, 2, 0, Math.PI * 2);
    ctx.arc(27, 21, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4a261';
    ctx.beginPath();
    ctx.moveTo(18, 25);
    ctx.lineTo(26, 25);
    ctx.lineTo(22, 30);
    ctx.closePath();
    ctx.fill();
  });

  // Snow sprite enemy (46x46)
  makeCanvas(scene, 'snow_sprite', 46, 46, (ctx) => {
    const grad = ctx.createRadialGradient(23, 20, 4, 23, 23, 20);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.65, '#bdeeff');
    grad.addColorStop(1, '#58b7dc');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#226685';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(23, 23, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ice crown spikes
    ctx.fillStyle = '#e0f7ff';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(23 + i * 7 - 4, 11);
      ctx.lineTo(23 + i * 7, 2);
      ctx.lineTo(23 + i * 7 + 4, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#18374a';
    ctx.beginPath();
    ctx.arc(18, 23, 2.3, 0, Math.PI * 2);
    ctx.arc(28, 23, 2.3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Wax seal projectile (28x28)
  makeCanvas(scene, 'wax_seal', 28, 28, (ctx) => {
    ctx.fillStyle = '#c83546';
    ctx.strokeStyle = '#5c141d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 === 0 ? 12 : 10;
      const x = 14 + Math.cos(a) * r;
      const y = 14 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffcf70';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(14, 14, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.arc(14, 14, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Giant red RETURN stamp projectile (52x38)
  makeCanvas(scene, 'stamp_red', 52, 38, (ctx) => {
    ctx.fillStyle = '#f7ebd2';
    ctx.strokeStyle = '#8f1f2d';
    ctx.lineWidth = 3;
    roundRect(ctx, 2, 4, 48, 30, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c83546';
    ctx.fillRect(8, 12, 36, 14);
    ctx.fillStyle = '#fff5e6';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RETURN', 26, 19);
  });

  // Collectible Wish Letter (40x32)
  makeCanvas(scene, 'letter_glow', 40, 32, (ctx) => {
    ctx.fillStyle = '#f7ebd2';
    ctx.strokeStyle = '#8a6542';
    ctx.lineWidth = 2;
    roundRect(ctx, 3, 4, 34, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, 6);
    ctx.lineTo(20, 18);
    ctx.lineTo(36, 6);
    ctx.stroke();
    // Red wax heart seal
    ctx.fillStyle = '#c83546';
    ctx.beginPath();
    ctx.arc(20, 17, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.arc(20, 17, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Postal Bells (42x46)
  (['bell_off', 'bell_on'] as const).forEach((key) => {
    makeCanvas(scene, key, 42, 46, (ctx) => {
      const lit = key === 'bell_on';
      ctx.fillStyle = lit ? '#ffdc75' : '#8da3b8';
      ctx.strokeStyle = lit ? '#8f5a12' : '#35495c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(10, 34);
      ctx.quadraticCurveTo(10, 10, 21, 10);
      ctx.quadraticCurveTo(32, 10, 32, 34);
      ctx.lineTo(36, 36);
      ctx.lineTo(6, 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = lit ? '#fff5cc' : '#556e85';
      ctx.beginPath();
      ctx.arc(21, 39, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ribbon bow
      ctx.fillStyle = '#c83546';
      ctx.beginPath();
      ctx.ellipse(15, 9, 6, 3.5, -0.35, 0, Math.PI * 2);
      ctx.ellipse(27, 9, 6, 3.5, 0.35, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  // Lantern post (36x110)
  makeCanvas(scene, 'lantern', 36, 110, (ctx) => {
    ctx.fillStyle = '#253140';
    ctx.fillRect(15, 32, 6, 76);
    ctx.fillRect(8, 102, 20, 8);
    roundRect(ctx, 10, 14, 16, 20, 4);
    ctx.fillStyle = '#ffcf70';
    ctx.fill();
    ctx.strokeStyle = '#1b2430';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#1b2430';
    ctx.beginPath();
    ctx.moveTo(6, 15);
    ctx.lineTo(18, 4);
    ctx.lineTo(30, 15);
    ctx.closePath();
    ctx.fill();
  });

  // Red polar mailbox checkpoint (44x68)
  makeCanvas(scene, 'mailbox', 44, 68, (ctx) => {
    ctx.fillStyle = '#4a2d1b';
    ctx.fillRect(19, 34, 6, 34);
    ctx.fillStyle = '#c83546';
    ctx.strokeStyle = '#5c141d';
    ctx.lineWidth = 2.2;
    roundRect(ctx, 7, 14, 30, 24, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcf70';
    ctx.fillRect(12, 22, 16, 4);
    // Flag
    ctx.fillStyle = '#ffcf70';
    ctx.fillRect(32, 6, 3, 18);
    ctx.fillRect(32, 6, 9, 6);
  });

  // Mail-spring bounce pad (64x28)
  makeCanvas(scene, 'spring_pad', 64, 28, (ctx) => {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 26);
    ctx.lineTo(50, 18);
    ctx.lineTo(14, 12);
    ctx.stroke();
    ctx.fillStyle = '#c83546';
    ctx.strokeStyle = '#5c141d';
    ctx.lineWidth = 2;
    roundRect(ctx, 4, 2, 56, 12, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7ebd2';
    for (let x = 12; x < 52; x += 14) {
      ctx.fillRect(x, 4, 6, 8);
    }
  });

  // Soft radial glow sprite (replaces harsh blown-out PointLight disks)
  makeCanvas(scene, 'glow_soft', 256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    g.addColorStop(0.28, 'rgba(255, 255, 255, 0.42)');
    g.addColorStop(0.62, 'rgba(255, 255, 255, 0.12)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });

  // Real transparent-cutout crescent moon
  makeCanvas(scene, 'moon_crescent', 112, 112, (ctx) => {
    ctx.fillStyle = '#fcf2d4';
    ctx.beginPath();
    ctx.arc(56, 56, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(72, 44, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  });

  // Soft decorative sky cloud puff
  makeCanvas(scene, 'cloud_puff', 160, 64, (ctx) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.arc(46, 38, 20, 0, Math.PI * 2);
    ctx.arc(78, 28, 26, 0, Math.PI * 2);
    ctx.arc(112, 38, 19, 0, Math.PI * 2);
    ctx.fill();
  });

  // Tiles (64x64 full, plus capless body & top scalloped cap strip for stacked platforms!)
  const tileSpecs: Array<[string, string, string, string]> = [
    ['tile_snow', '#335275', '#203752', '#f4f9ff'],
    ['tile_wood', '#72492c', '#4a2d1b', '#f4f9ff'],
    ['tile_workshop', '#5a2d3a', '#3b1c26', '#d9a441'],
    ['tile_ice', '#5ea3c8', '#336c8f', '#e6f9ff'],
    ['tile_brass', '#2a4d69', '#1a3247', '#ffcf70']
  ];
  tileSpecs.forEach(([key, body, dark, cap]) => {
    makeCanvas(scene, `${key}_body`, 64, 64, (ctx) => {
      ctx.fillStyle = body;
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = dark;
      ctx.fillRect(0, 32, 64, 32);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(6, 10, 22, 14);
      ctx.fillRect(36, 40, 20, 14);
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(0.75, 0.75, 62.5, 62.5);
    });

    makeCanvas(scene, `${key}_cap`, 64, 24, (ctx) => {
      ctx.fillStyle = cap;
      roundRect(ctx, 0, 0, 64, 13, 5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(14, 12, 6, 0, Math.PI);
      ctx.arc(38, 11, 8, 0, Math.PI);
      ctx.arc(54, 12, 5, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.fillRect(4, 2, 56, 3);
    });

    makeCanvas(scene, key, 64, 64, (ctx) => {
      ctx.fillStyle = body;
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = dark;
      ctx.fillRect(0, 32, 64, 32);
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(0.75, 0.75, 62.5, 62.5);
      ctx.fillStyle = cap;
      roundRect(ctx, 0, 0, 64, 13, 5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(14, 12, 6, 0, Math.PI);
      ctx.arc(38, 11, 8, 0, Math.PI);
      ctx.arc(54, 12, 5, 0, Math.PI);
      ctx.fill();
    });
  });

  // Unlockable Gates (36x140)
  makeCanvas(scene, 'gate_snow', 36, 140, (ctx) => {
    ctx.fillStyle = '#7cd2ef';
    ctx.strokeStyle = '#25607a';
    ctx.lineWidth = 2.5;
    roundRect(ctx, 4, 2, 28, 136, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 12);
    ctx.lineTo(14, 120);
    ctx.stroke();
  });

  makeCanvas(scene, 'gate_ribbon', 36, 140, (ctx) => {
    ctx.fillStyle = '#c83546';
    ctx.strokeStyle = '#5c141d';
    ctx.lineWidth = 2.5;
    roundRect(ctx, 6, 2, 24, 136, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcf70';
    ctx.fillRect(15, 4, 6, 132);
    ctx.beginPath();
    ctx.ellipse(8, 68, 8, 12, -0.3, 0, Math.PI * 2);
    ctx.ellipse(28, 68, 8, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Santa's desk with clue letter (96x58)
  makeCanvas(scene, 'desk_clue', 96, 58, (ctx) => {
    ctx.fillStyle = '#5c3322';
    ctx.strokeStyle = '#2e170f';
    ctx.lineWidth = 2;
    roundRect(ctx, 4, 24, 88, 32, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7c4830';
    roundRect(ctx, 0, 18, 96, 10, 4);
    ctx.fill();
    ctx.stroke();
    // Glowing Ransom Note resting on top
    ctx.fillStyle = '#f7ebd2';
    ctx.strokeStyle = '#8a6542';
    roundRect(ctx, 30, 6, 36, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#223044';
    ctx.beginPath();
    ctx.arc(48, 15, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Reserve Sleigh with Dasher (130x66)
  makeCanvas(scene, 'sleigh', 130, 66, (ctx) => {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Gold runner
    ctx.strokeStyle = '#ffcf70';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, 56);
    ctx.lineTo(66, 56);
    ctx.quadraticCurveTo(80, 56, 78, 42);
    ctx.stroke();
    // Crimson sleigh body
    ctx.fillStyle = '#c83546';
    ctx.strokeStyle = '#5c141d';
    ctx.lineWidth = 2;
    roundRect(ctx, 10, 28, 56, 22, 9);
    ctx.fill();
    ctx.stroke();
    // Milo head inside sleigh
    ctx.fillStyle = '#ffdfc4';
    ctx.beginPath();
    ctx.arc(32, 22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c83546';
    ctx.beginPath();
    ctx.arc(32, 18, 9.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f7ebd2';
    ctx.fillRect(22, 17, 20, 4);
    // Reins
    ctx.strokeStyle = '#ffcf70';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 34);
    ctx.lineTo(92, 34);
    ctx.stroke();
    // Dasher soaring ahead
    ctx.fillStyle = '#9c633a';
    ctx.strokeStyle = '#331d10';
    roundRect(ctx, 84, 24, 32, 16, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(116, 20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#4a311e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(114, 12);
    ctx.lineTo(112, 3);
    ctx.moveTo(118, 12);
    ctx.lineTo(124, 4);
    ctx.stroke();
    // Bell collar glow
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.arc(111, 29, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Storm cloud obstacle (96x56)
  makeCanvas(scene, 'storm_cloud', 96, 56, (ctx) => {
    ctx.fillStyle = '#394761';
    ctx.strokeStyle = '#1b2436';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(28, 32, 18, 0, Math.PI * 2);
    ctx.arc(48, 22, 20, 0, Math.PI * 2);
    ctx.arc(68, 32, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.moveTo(48, 32);
    ctx.lineTo(42, 44);
    ctx.lineTo(50, 44);
    ctx.lineTo(46, 54);
    ctx.lineTo(58, 40);
    ctx.lineTo(50, 40);
    ctx.closePath();
    ctx.fill();
  });

  // Airmail Ring (40x110)
  makeCanvas(scene, 'mail_ring', 40, 110, (ctx) => {
    ctx.strokeStyle = '#ffcf70';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(20, 55, 13, 48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#c83546';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(20, 55, 13, 48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  });

  // Pine tree & South Pole crystal props
  makeCanvas(scene, 'pine_tree', 92, 140, (ctx) => {
    ctx.fillStyle = '#4a2d1b';
    ctx.fillRect(39, 108, 14, 30);
    const layers = [
      [46, 12, 12, 50],
      [46, 36, 4, 78],
      [46, 62, 0, 112]
    ];
    layers.forEach(([cx, topY, edgeX, botY]) => {
      ctx.fillStyle = '#1d4c3e';
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(92 - edgeX, botY);
      ctx.lineTo(edgeX, botY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#eef8ff';
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx + (46 - edgeX) * 0.45, topY + 18);
      ctx.lineTo(cx, topY + 14);
      ctx.lineTo(cx - (46 - edgeX) * 0.45, topY + 18);
      ctx.closePath();
      ctx.fill();
    });
  });

  makeCanvas(scene, 'south_crystal', 64, 120, (ctx) => {
    ctx.fillStyle = 'rgba(130, 224, 255, 0.72)';
    ctx.strokeStyle = '#e8fbff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, 4);
    ctx.lineTo(54, 48);
    ctx.lineTo(44, 116);
    ctx.lineTo(20, 116);
    ctx.lineTo(10, 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  makeCanvas(scene, 'cottage', 150, 124, (ctx) => {
    ctx.fillStyle = '#6c422c';
    ctx.strokeStyle = '#361f14';
    ctx.lineWidth = 2.5;
    roundRect(ctx, 18, 48, 114, 74, 4);
    ctx.fill();
    ctx.stroke();
    // Glowing cozy windows
    ctx.fillStyle = '#ffcf70';
    roundRect(ctx, 34, 68, 26, 24, 4);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 90, 68, 26, 24, 4);
    ctx.fill();
    ctx.stroke();
    // Door
    ctx.fillStyle = '#c83546';
    roundRect(ctx, 64, 78, 22, 44, 4);
    ctx.fill();
    ctx.stroke();
    // Roof with thick snow
    ctx.fillStyle = '#3e211b';
    ctx.beginPath();
    ctx.moveTo(4, 52);
    ctx.lineTo(75, 10);
    ctx.lineTo(146, 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4f9ff';
    ctx.beginPath();
    ctx.moveTo(4, 52);
    ctx.lineTo(75, 8);
    ctx.lineTo(146, 52);
    ctx.lineTo(132, 58);
    ctx.lineTo(75, 22);
    ctx.lineTo(18, 58);
    ctx.closePath();
    ctx.fill();
  });

  // Particle textures
  makeCanvas(scene, 'p_snow', 14, 14, (ctx) => {
    const g = ctx.createRadialGradient(7, 7, 1, 7, 7, 6.5);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 14, 14);
  });

  makeCanvas(scene, 'p_spark', 16, 16, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(10, 6);
    ctx.lineTo(16, 8);
    ctx.lineTo(10, 10);
    ctx.lineTo(8, 16);
    ctx.lineTo(6, 10);
    ctx.lineTo(0, 8);
    ctx.lineTo(6, 6);
    ctx.closePath();
    ctx.fill();
  });
}
