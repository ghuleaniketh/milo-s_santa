import Phaser from 'phaser';

export function isWebGL(scene: Phaser.Scene): boolean {
  return scene.renderer.type === Phaser.WEBGL;
}

export function safeEnableLighting(scene: Phaser.Scene, ambientColor: number): boolean {
  if (!isWebGL(scene)) return false;
  scene.lights.enable().setAmbientColor(ambientColor);
  return true;
}

export function safeSetLit(scene: Phaser.Scene, obj: Phaser.GameObjects.GameObject): void {
  if (!isWebGL(scene)) return;
  const lit = obj as unknown as { setLighting?: (enabled: boolean) => void };
  if (typeof lit.setLighting === 'function') {
    lit.setLighting(true);
  }
}

export function safeAddGlow(
  scene: Phaser.Scene,
  obj: Phaser.GameObjects.GameObject,
  color: number,
  outerStrength = 3
): void {
  if (!isWebGL(scene)) return;
  const target = obj as unknown as {
    enableFilters?: () => void;
    filters?: { internal: { addGlow: (c: number, o?: number, i?: number, s?: number, k?: boolean, q?: number, d?: number) => { setPaddingOverride: (v: null) => void } } } | null;
  };
  if (typeof target.enableFilters === 'function') {
    target.enableFilters();
    target.filters?.internal?.addGlow(color, outerStrength, 0, 1, false, 6, 6)?.setPaddingOverride(null);
  }
}

export function safeAddVignette(
  scene: Phaser.Scene,
  radius = 0.72,
  strength = 0.34,
  color = 0x050b18
): void {
  if (!isWebGL(scene)) return;
  scene.cameras.main.filters.external.addVignette(0.5, 0.5, radius, strength, color);
}

export function safePointGlow(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  radius: number,
  intensity = 0.28
): Phaser.GameObjects.Image {
  const glow = scene.add.image(x, y, 'glow_soft');
  glow.setDisplaySize(radius * 2, radius * 2);
  glow.setTint(color).setTintMode(Phaser.TintModes.MULTIPLY);
  glow.setAlpha(Math.min(0.42, Math.max(0.08, intensity * 0.72)));
  if (isWebGL(scene)) {
    glow.setBlendMode(Phaser.BlendModes.ADD);
  }
  return glow;
}
