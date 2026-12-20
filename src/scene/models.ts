import * as THREE from 'three';
import type { ModelPresetId } from '../data/showcase';
import type { SceneMaterialSet } from './materials';

export interface ExplodablePart {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  offset: THREE.Vector3;
}

export interface MonumentRig {
  group: THREE.Group;
  explodables: ExplodablePart[];
  animated: {
    ringOuter?: THREE.Object3D;
    ringMid?: THREE.Object3D;
    ringInner?: THREE.Object3D;
    core?: THREE.Object3D;
    crown?: THREE.Object3D;
    orbiters: THREE.Object3D[];
  };
  dispose: () => void;
}

function createBeveledArchShape(outerR: number, innerR: number, legHeight: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-outerR, 0);
  shape.lineTo(-outerR, legHeight);
  shape.absarc(0, legHeight, outerR, Math.PI, 0, true);
  shape.lineTo(outerR, 0);
  shape.lineTo(innerR, 0);
  shape.lineTo(innerR, legHeight);
  shape.absarc(0, legHeight, innerR, 0, Math.PI, false);
  shape.lineTo(-innerR, 0);
  shape.closePath();
  return shape;
}

function createOctaStarShape(outerR: number, innerR: number): THREE.Shape {
  const shape = new THREE.Shape();
  const points = 8;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i / (points * 2)) * Math.PI * 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function registerPart(
  rig: MonumentRig,
  obj: THREE.Object3D,
  explodeOffset: THREE.Vector3
) {
  rig.explodables.push({
    object: obj,
    basePos: obj.position.clone(),
    offset: explodeOffset,
  });
}

function collectGeometries(root: THREE.Object3D): THREE.BufferGeometry[] {
  const seen = new Set<THREE.BufferGeometry>();
  root.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry) {
      seen.add(child.geometry);
    }
  });
  return Array.from(seen);
}

function buildSteppedPlinth(mats: SceneMaterialSet, radius = 1.95): THREE.Group {
  const plinth = new THREE.Group();

  const lowerGeo = new THREE.CylinderGeometry(radius, radius + 0.14, 0.24, 48);
  const lower = new THREE.Mesh(lowerGeo, mats.stone);
  lower.position.y = 0.12;
  lower.receiveShadow = true;
  lower.castShadow = true;
  plinth.add(lower);

  const trimGeo = new THREE.TorusGeometry(radius - 0.04, 0.028, 14, 64);
  const trim = new THREE.Mesh(trimGeo, mats.primaryMetal);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 0.245;
  plinth.add(trim);

  const upperGeo = new THREE.CylinderGeometry(radius * 0.78, radius * 0.84, 0.14, 48);
  const upper = new THREE.Mesh(upperGeo, mats.stone);
  upper.position.y = 0.31;
  upper.receiveShadow = true;
  upper.castShadow = true;
  plinth.add(upper);

  return plinth;
}

export function buildAstrolabeMonument(mats: SceneMaterialSet): MonumentRig {
  const group = new THREE.Group();
  const rig: MonumentRig = {
    group,
    explodables: [],
    animated: { orbiters: [] },
    dispose: () => {},
  };

  // Base stepped plinth grounded at y = 0
  const plinth = buildSteppedPlinth(mats, 1.85);
  group.add(plinth);
  registerPart(rig, plinth, new THREE.Vector3(0, -0.45, 0));

  // Beveled stone arch cradle inspired by Moroccan architecture
  const archShape = createBeveledArchShape(1.58, 1.34, 0.9);
  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 32,
  });
  archGeo.center();

  const archA = new THREE.Mesh(archGeo, mats.stone);
  archA.position.set(0, 1.62, 0);
  archA.castShadow = true;
  archA.receiveShadow = true;
  group.add(archA);
  registerPart(rig, archA, new THREE.Vector3(0, -0.1, -0.75));

  const archB = new THREE.Mesh(archGeo, mats.secondaryMetal);
  archB.position.set(0, 1.62, 0);
  archB.rotation.y = Math.PI / 2;
  archB.scale.setScalar(0.92);
  archB.castShadow = true;
  group.add(archB);
  registerPart(rig, archB, new THREE.Vector3(0.7, 0.08, 0));

  // Outer brass gimbal ring
  const outerRingGroup = new THREE.Group();
  outerRingGroup.position.set(0, 2.08, 0);
  const outerRingGeo = new THREE.TorusGeometry(1.18, 0.068, 20, 72);
  const outerRing = new THREE.Mesh(outerRingGeo, mats.primaryMetal);
  outerRing.castShadow = true;
  outerRingGroup.add(outerRing);

  // Cardinal notches on outer ring
  const notchGeo = new THREE.BoxGeometry(0.11, 0.22, 0.14);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const notch = new THREE.Mesh(notchGeo, mats.secondaryMetal);
    notch.position.set(Math.cos(angle) * 1.18, Math.sin(angle) * 1.18, 0);
    notch.rotation.z = angle + Math.PI / 2;
    outerRingGroup.add(notch);
  }
  group.add(outerRingGroup);
  rig.animated.ringOuter = outerRingGroup;
  registerPart(rig, outerRingGroup, new THREE.Vector3(0, 0.55, 0.65));

  // Middle beveled ring
  const midRingGroup = new THREE.Group();
  midRingGroup.position.set(0, 2.08, 0);
  const midRingGeo = new THREE.TorusGeometry(0.88, 0.048, 18, 64);
  const midRing = new THREE.Mesh(midRingGeo, mats.primaryMetal);
  midRing.rotation.x = Math.PI / 3;
  midRing.castShadow = true;
  midRingGroup.add(midRing);

  const pinGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.24, 12);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pin = new THREE.Mesh(pinGeo, mats.accentGlow);
    pin.position.set(Math.cos(a) * 0.88, 0, Math.sin(a) * 0.88);
    pin.rotation.z = Math.PI / 2;
    pin.rotation.y = -a;
    midRingGroup.add(pin);
  }
  group.add(midRingGroup);
  rig.animated.ringMid = midRingGroup;
  registerPart(rig, midRingGroup, new THREE.Vector3(-0.68, 0.42, 0.25));

  // Inner thin precision ring
  const innerRingGeo = new THREE.TorusGeometry(0.62, 0.026, 16, 56);
  const innerRing = new THREE.Mesh(innerRingGeo, mats.secondaryMetal);
  innerRing.position.set(0, 2.08, 0);
  innerRing.rotation.y = Math.PI / 4;
  group.add(innerRing);
  rig.animated.ringInner = innerRing;
  registerPart(rig, innerRing, new THREE.Vector3(0.45, 0.72, -0.35));

  // Central faceted optical crystal core with metallic collar
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 2.08, 0);

  const crystalGeo = new THREE.OctahedronGeometry(0.42, 0);
  const crystal = new THREE.Mesh(crystalGeo, mats.glass);
  crystal.renderOrder = 2;
  coreGroup.add(crystal);

  const innerCoreGeo = new THREE.IcosahedronGeometry(0.18, 0);
  const innerCore = new THREE.Mesh(innerCoreGeo, mats.accentGlow);
  coreGroup.add(innerCore);

  const collarGeo = new THREE.TorusGeometry(0.36, 0.022, 12, 32);
  const collar = new THREE.Mesh(collarGeo, mats.primaryMetal);
  collar.rotation.x = Math.PI / 2;
  coreGroup.add(collar);

  group.add(coreGroup);
  rig.animated.core = coreGroup;
  registerPart(rig, coreGroup, new THREE.Vector3(0, 1.05, 0));

  // Precision-lathed finial spire beneath the ring
  const lathePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.38, 0.0),
    new THREE.Vector2(0.32, 0.14),
    new THREE.Vector2(0.14, 0.34),
    new THREE.Vector2(0.18, 0.56),
    new THREE.Vector2(0.09, 0.85),
    new THREE.Vector2(0.14, 1.08),
    new THREE.Vector2(0.04, 1.24),
  ];
  const finialGeo = new THREE.LatheGeometry(lathePoints, 32);
  const finial = new THREE.Mesh(finialGeo, mats.primaryMetal);
  finial.position.set(0, 0.38, 0);
  finial.castShadow = true;
  group.add(finial);
  registerPart(rig, finial, new THREE.Vector3(0, -0.25, 0.45));

  // 3 orbiting accent spheres
  const orbGeo = new THREE.SphereGeometry(0.085, 20, 20);
  for (let i = 0; i < 3; i++) {
    const orb = new THREE.Mesh(orbGeo, i === 1 ? mats.accentGlow : mats.primaryMetal);
    orb.userData = { angle: (i / 3) * Math.PI * 2, radius: 1.52 + i * 0.14, yOffset: 2.05 + (i - 1) * 0.35 };
    group.add(orb);
    rig.animated.orbiters.push(orb);
  }

  rig.dispose = () => {
    collectGeometries(group).forEach((g) => g.dispose());
  };

  return rig;
}

export function buildPavilionMonument(mats: SceneMaterialSet): MonumentRig {
  const group = new THREE.Group();
  const rig: MonumentRig = {
    group,
    explodables: [],
    animated: { orbiters: [] },
    dispose: () => {},
  };

  const plinth = buildSteppedPlinth(mats, 1.9);
  group.add(plinth);
  registerPart(rig, plinth, new THREE.Vector3(0, -0.45, 0));

  // Moroccan 8-point geometric star terrace
  const starShape = createOctaStarShape(1.22, 0.92);
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  starGeo.rotateX(Math.PI / 2);

  const starTier1 = new THREE.Mesh(starGeo, mats.primaryMetal);
  starTier1.position.set(0, 0.56, 0);
  starTier1.castShadow = true;
  group.add(starTier1);
  registerPart(rig, starTier1, new THREE.Vector3(0, -0.1, 0));

  // Glass atrium core column
  const glassColGeo = new THREE.CylinderGeometry(0.54, 0.68, 2.35, 8);
  const glassCol = new THREE.Mesh(glassColGeo, mats.glass);
  glassCol.position.set(0, 1.72, 0);
  glassCol.renderOrder = 2;
  group.add(glassCol);
  rig.animated.core = glassCol;
  registerPart(rig, glassCol, new THREE.Vector3(0, 0.6, 0));

  // Inner luminous core rod
  const innerRodGeo = new THREE.CylinderGeometry(0.16, 0.24, 2.05, 8);
  const innerRod = new THREE.Mesh(innerRodGeo, mats.accentGlow);
  innerRod.position.set(0, 1.65, 0);
  group.add(innerRod);

  // 4 extruded beveled stone architectural fins around the glass atrium
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.46, 0);
  finShape.lineTo(0.32, 2.15);
  finShape.lineTo(0.1, 2.55);
  finShape.lineTo(0, 2.55);
  finShape.closePath();

  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  finGeo.translate(0, 0, -0.07);

  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fin = new THREE.Mesh(finGeo, mats.stone);
    fin.position.set(Math.cos(angle) * 0.62, 0.45, Math.sin(angle) * 0.62);
    fin.rotation.y = -angle;
    fin.castShadow = true;
    group.add(fin);
    registerPart(
      rig,
      fin,
      new THREE.Vector3(Math.cos(angle) * 0.85, 0.18, Math.sin(angle) * 0.85)
    );
  }

  // Floating brass louver rings
  const ringGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const r = 1.05 - i * 0.14;
    const ringGeo = new THREE.TorusGeometry(r, 0.04, 14, 48);
    const ring = new THREE.Mesh(ringGeo, i === 1 ? mats.secondaryMetal : mats.primaryMetal);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.2 + i * 0.66;
    ring.castShadow = true;
    ringGroup.add(ring);
  }
  group.add(ringGroup);
  rig.animated.ringOuter = ringGroup;
  registerPart(rig, ringGroup, new THREE.Vector3(0, 0.85, 0));

  // Crown spire
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 3.02, 0);
  const crownStar = new THREE.Mesh(starGeo, mats.primaryMetal);
  crownStar.scale.set(0.68, 0.68, 0.68);
  crownGroup.add(crownStar);

  const capGeo = new THREE.ConeGeometry(0.32, 0.64, 8);
  const cap = new THREE.Mesh(capGeo, mats.secondaryMetal);
  cap.position.y = 0.34;
  crownGroup.add(cap);

  group.add(crownGroup);
  rig.animated.crown = crownGroup;
  registerPart(rig, crownGroup, new THREE.Vector3(0, 1.35, 0));

  rig.dispose = () => {
    collectGeometries(group).forEach((g) => g.dispose());
  };

  return rig;
}

export function buildHelixMonument(mats: SceneMaterialSet): MonumentRig {
  const group = new THREE.Group();
  const rig: MonumentRig = {
    group,
    explodables: [],
    animated: { orbiters: [] },
    dispose: () => {},
  };

  const plinth = buildSteppedPlinth(mats, 1.82);
  group.add(plinth);
  registerPart(rig, plinth, new THREE.Vector3(0, -0.45, 0));

  // Central precision spindle
  const spindlePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.18, 0.25),
    new THREE.Vector2(0.07, 1.1),
    new THREE.Vector2(0.15, 1.65),
    new THREE.Vector2(0.07, 2.2),
    new THREE.Vector2(0.22, 2.65),
    new THREE.Vector2(0.0, 2.95),
  ];
  const spindleGeo = new THREE.LatheGeometry(spindlePoints, 28);
  const spindle = new THREE.Mesh(spindleGeo, mats.stone);
  spindle.position.set(0, 0.38, 0);
  spindle.castShadow = true;
  group.add(spindle);
  registerPart(rig, spindle, new THREE.Vector3(0, -0.2, 0));

  // Interlocking torus knot sculpture
  const knotGeo = new THREE.TorusKnotGeometry(0.86, 0.145, 112, 20, 2, 3);
  const knot = new THREE.Mesh(knotGeo, mats.primaryMetal);
  knot.position.set(0, 2.04, 0);
  knot.castShadow = true;
  group.add(knot);
  rig.animated.ringOuter = knot;
  registerPart(rig, knot, new THREE.Vector3(0, 0.7, 0.45));

  // Translucent faceted satellite polyhedrons
  const polyGeo = new THREE.IcosahedronGeometry(0.28, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const poly = new THREE.Mesh(polyGeo, i % 2 === 0 ? mats.glass : mats.secondaryMetal);
    poly.position.set(Math.cos(a) * 1.48, 1.85 + Math.sin(a * 2) * 0.25, Math.sin(a) * 1.48);
    poly.renderOrder = i % 2 === 0 ? 2 : 1;
    poly.userData = { angle: a, radius: 1.48, yOffset: 2.0 + (i % 2 === 0 ? 0.3 : -0.3) };
    group.add(poly);
    rig.animated.orbiters.push(poly);
    registerPart(
      rig,
      poly,
      new THREE.Vector3(Math.cos(a) * 0.85, 0.25, Math.sin(a) * 0.85)
    );
  }

  // Secondary tilted framing ring
  const frameRingGeo = new THREE.TorusGeometry(1.52, 0.032, 14, 72);
  const frameRing = new THREE.Mesh(frameRingGeo, mats.accentGlow);
  frameRing.position.set(0, 2.04, 0);
  frameRing.rotation.x = Math.PI / 2.6;
  frameRing.rotation.y = Math.PI / 6;
  group.add(frameRing);
  rig.animated.ringMid = frameRing;
  registerPart(rig, frameRing, new THREE.Vector3(0.4, 0.5, -0.6));

  rig.dispose = () => {
    collectGeometries(group).forEach((g) => g.dispose());
  };

  return rig;
}

export function createMonument(preset: ModelPresetId, mats: SceneMaterialSet): MonumentRig {
  switch (preset) {
    case 'pavilion':
      return buildPavilionMonument(mats);
    case 'helix':
      return buildHelixMonument(mats);
    case 'astrolabe':
    default:
      return buildAstrolabeMonument(mats);
  }
}
