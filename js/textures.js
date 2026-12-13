import * as THREE from 'three';

const textureCache = new Map();
let maxAnisotropy = 4;

export function setTextureAnisotropy(value) {
  maxAnisotropy = Math.max(1, value || 1);
}

function adjustHexColor(hex, amount) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amount);
  return `#${c.getHexString()}`;
}

export function createWoodTexture(baseHex = '#C8A984', plankMode = true, repeatX = 3, repeatY = 3) {
  const key = `wood:${baseHex}:${plankMode}:${repeatX}:${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const plankCount = plankMode ? 6 : 1;
  const plankH = size / plankCount;

  // Deterministic pseudo-random helper for consistent textures
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const shadeOffset = (rand() - 0.5) * 0.05;
    ctx.fillStyle = adjustHexColor(baseHex, shadeOffset);
    ctx.fillRect(0, y0, size, plankH);

    // Fine wood grain fibers
    for (let i = 0; i < 42; i++) {
      const gy = y0 + rand() * plankH;
      const alpha = 0.04 + rand() * 0.08;
      ctx.strokeStyle = i % 2 === 0
        ? `rgba(45, 28, 12, ${alpha})`
        : `rgba(255, 245, 230, ${alpha * 0.55})`;
      ctx.lineWidth = 0.7 + rand() * 1.8;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const wave = (rand() - 0.5) * 6;
      ctx.bezierCurveTo(size * 0.33, gy + wave, size * 0.66, gy - wave, size, gy + (rand() - 0.5) * 3);
      ctx.stroke();
    }

    if (plankMode) {
      // Horizontal plank seam
      ctx.fillStyle = 'rgba(30, 20, 10, 0.22)';
      ctx.fillRect(0, y0, size, 2);

      // Vertical staggered joint
      const jointX = ((p * 173 + 90) % (size - 80)) + 40;
      ctx.fillRect(jointX, y0, 2, plankH);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = maxAnisotropy;
  textureCache.set(key, texture);
  return texture;
}

export function createTileTexture(baseHex = '#E5E3DD', repeatX = 4, repeatY = 4) {
  const key = `tile:${baseHex}:${repeatX}:${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const tiles = 2;
  const tileSize = size / tiles;
  let seed = 109;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      const tx = c * tileSize;
      const ty = r * tileSize;
      ctx.fillStyle = adjustHexColor(baseHex, (rand() - 0.5) * 0.025);
      ctx.fillRect(tx, ty, tileSize, tileSize);

      // Subtle stone veining
      for (let v = 0; v < 18; v++) {
        ctx.fillStyle = `rgba(0,0,0,${0.015 + rand() * 0.02})`;
        ctx.beginPath();
        ctx.arc(tx + rand() * tileSize, ty + rand() * tileSize, 4 + rand() * 18, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Grout lines
  ctx.strokeStyle = 'rgba(90, 90, 86, 0.25)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= tiles; i++) {
    const pos = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = maxAnisotropy;
  textureCache.set(key, texture);
  return texture;
}

export function createFabricTexture(baseHex = '#D9D6CE', repeatX = 4, repeatY = 4) {
  const key = `fabric:${baseHex}:${repeatX}:${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle woven linen/boucle crosshatch
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 0; y < size; y += 4) {
    ctx.fillRect(0, y, size, 1);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.045)';
  for (let x = 0; x < size; x += 4) {
    ctx.fillRect(x, 0, 1, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = maxAnisotropy;
  textureCache.set(key, texture);
  return texture;
}

export function createPlasterTexture(baseHex = '#F4F3EF') {
  const key = `plaster:${baseHex}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  let seed = 17;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.015)' : 'rgba(255,255,255,0.025)';
    ctx.fillRect(rand() * size, rand() * size, 3 + rand() * 8, 2 + rand() * 6);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = maxAnisotropy;
  textureCache.set(key, texture);
  return texture;
}

export function createContactShadowTexture() {
  const key = 'contact-shadow';
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, 'rgba(18, 20, 22, 0.34)');
  grad.addColorStop(0.55, 'rgba(18, 20, 22, 0.14)');
  grad.addColorStop(1, 'rgba(18, 20, 22, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  textureCache.set(key, texture);
  return texture;
}

export function disposeAllCachedTextures() {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}
