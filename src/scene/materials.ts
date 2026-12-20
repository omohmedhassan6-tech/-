import * as THREE from 'three';
import type { FinishId } from '../data/showcase';

export interface SceneMaterialSet {
  primaryMetal: THREE.MeshPhysicalMaterial;
  secondaryMetal: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  accentGlow: THREE.MeshStandardMaterial;
  contactShadowTex: THREE.CanvasTexture;
  textures: THREE.Texture[];
  dispose: () => void;
}

function createBrushedBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const shade = 108 + Math.floor(Math.sin(y * 1.7) * 14 + ((y * 73) % 31) - 15);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 64; i++) {
      const y = (i * 19) % size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = anisotropy;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBasaltTextures(anisotropy: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (aCtx && bCtx) {
    aCtx.fillStyle = '#1b1f28';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 950; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 5;
      const v = Math.floor(20 + rand() * 24);
      aCtx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.42)`;
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      const bv = Math.floor(95 + rand() * 70);
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(2, 2);
  albedo.anisotropy = anisotropy;
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);
  bump.anisotropy = anisotropy;
  bump.colorSpace = THREE.NoColorSpace;
  bump.needsUpdate = true;

  return { albedo, bump };
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.34)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const FINISH_CONFIG: Record<
  FinishId,
  {
    primaryColor: number;
    primaryMetalness: number;
    primaryRoughness: number;
    secondaryColor: number;
    stoneColor: number;
    accentColor: number;
    glassTint: number;
  }
> = {
  brass: {
    primaryColor: 0xd9ae5f,
    primaryMetalness: 0.94,
    primaryRoughness: 0.22,
    secondaryColor: 0x8f6b32,
    stoneColor: 0x222631,
    accentColor: 0xf4c973,
    glassTint: 0x99b7d6,
  },
  obsidian: {
    primaryColor: 0x262c38,
    primaryMetalness: 0.78,
    primaryRoughness: 0.28,
    secondaryColor: 0xd4a853,
    stoneColor: 0x161920,
    accentColor: 0xe3b862,
    glassTint: 0x5c708a,
  },
  titanium: {
    primaryColor: 0xc2cad6,
    primaryMetalness: 0.96,
    primaryRoughness: 0.19,
    secondaryColor: 0x627187,
    stoneColor: 0x20252e,
    accentColor: 0x88b4e8,
    glassTint: 0xaad0f0,
  },
};

export function createSceneMaterials(
  anisotropy: number,
  isSoftwareGl: boolean,
  initialFinish: FinishId
): SceneMaterialSet {
  const brushedBump = createBrushedBumpTexture(anisotropy);
  const basalt = createBasaltTextures(anisotropy);
  const contactShadowTex = createContactShadowTexture();
  const cfg = FINISH_CONFIG[initialFinish];

  const primaryMetal = new THREE.MeshPhysicalMaterial({
    color: cfg.primaryColor,
    metalness: cfg.primaryMetalness,
    roughness: cfg.primaryRoughness,
    bumpMap: brushedBump,
    bumpScale: 0.015,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
  });

  const secondaryMetal = new THREE.MeshStandardMaterial({
    color: cfg.secondaryColor,
    metalness: 0.88,
    roughness: 0.36,
    bumpMap: brushedBump,
    bumpScale: 0.01,
  });

  const stone = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: basalt.albedo,
    bumpMap: basalt.bump,
    bumpScale: 0.035,
    roughness: 0.84,
    metalness: 0.08,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: cfg.glassTint,
    metalness: 0.05,
    roughness: 0.09,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    ior: 1.56,
    thickness: 0.9,
    transmission: isSoftwareGl ? 0 : 0.86,
    transparent: true,
    opacity: isSoftwareGl ? 0.42 : 1,
    depthWrite: !isSoftwareGl,
  });

  const accentGlow = new THREE.MeshStandardMaterial({
    color: cfg.accentColor,
    emissive: cfg.accentColor,
    emissiveIntensity: 0.95,
    roughness: 0.25,
    metalness: 0.2,
  });

  const textures = [brushedBump, basalt.albedo, basalt.bump, contactShadowTex];

  return {
    primaryMetal,
    secondaryMetal,
    stone,
    glass,
    accentGlow,
    contactShadowTex,
    textures,
    dispose: () => {
      primaryMetal.dispose();
      secondaryMetal.dispose();
      stone.dispose();
      glass.dispose();
      accentGlow.dispose();
      textures.forEach((t) => t.dispose());
    },
  };
}

export function applyFinishToMaterials(mats: SceneMaterialSet, finish: FinishId) {
  const cfg = FINISH_CONFIG[finish];
  mats.primaryMetal.color.setHex(cfg.primaryColor);
  mats.primaryMetal.metalness = cfg.primaryMetalness;
  mats.primaryMetal.roughness = cfg.primaryRoughness;
  mats.secondaryMetal.color.setHex(cfg.secondaryColor);
  mats.glass.color.setHex(cfg.glassTint);
  mats.accentGlow.color.setHex(cfg.accentColor);
  mats.accentGlow.emissive.setHex(cfg.accentColor);
}
