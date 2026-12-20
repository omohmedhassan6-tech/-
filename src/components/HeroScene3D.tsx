import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { FinishId, ModelPresetId } from '../data/showcase';
import { applyFinishToMaterials, createSceneMaterials } from '../scene/materials';
import { createMonument, type MonumentRig } from '../scene/models';

interface HeroScene3DProps {
  preset: ModelPresetId;
  finish: FinishId;
  explodeFactor: number;
  resetSignal: number;
}

const _vec3 = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function HeroScene3D({
  preset,
  finish,
  explodeFactor,
  resetSignal,
}: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    preset,
    finish,
    explodeTarget: explodeFactor,
    explodeCurrent: explodeFactor,
    resetSignal,
    lastResetSignal: resetSignal,
  });

  useEffect(() => {
    stateRef.current.preset = preset;
    stateRef.current.finish = finish;
    stateRef.current.explodeTarget = explodeFactor;
    stateRef.current.resetSignal = resetSignal;
  }, [preset, finish, explodeFactor, resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x090b10, 0);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-label', 'عرض مجسم ثلاثي الأبعاد تفاعلي');
    renderer.domElement.setAttribute('role', 'img');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090b10, 0.055);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    const defaultCamPos = new THREE.Vector3(0.45, 2.9, 8.45);
    const defaultTarget = new THREE.Vector3(0, 1.72, 0);
    camera.position.copy(defaultCamPos);

    // Environment reflections (PMREM RoomEnvironment) on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Balanced warm/cool 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0x88a8e0, 0x1b1510, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.35);
    keyLight.position.set(4.5, 7.5, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 5.5;
      keyLight.shadow.camera.bottom = -2.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9ec0f5, 1.25);
    rimLight.position.set(-5.2, 4.2, -4.5);
    scene.add(rimLight);

    const fillPoint = new THREE.PointLight(0xe5b864, 1.4, 14, 1.6);
    fillPoint.position.set(-2.2, 2.2, 3.6);
    scene.add(fillPoint);

    // Studio softbox only on GPU
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff1d6, 3.2, 4.5, 2.5);
      softbox.position.set(3.5, 3.8, 3.2);
      softbox.lookAt(0, 1.9, 0);
      scene.add(softbox);
    }

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const mats = createSceneMaterials(maxAnisotropy, isSoftwareGl, stateRef.current.finish);

    // Soft radial contact shadow disc flush beneath monument
    const shadowGeo = new THREE.CircleGeometry(3.2, 48);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: mats.contactShadowTex,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.006;
    scene.add(shadowDisc);

    // Subtle reflective floor ring for grounded depth
    const floorRingGeo = new THREE.RingGeometry(2.02, 2.06, 72);
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: 0xd4a853,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.015;
    scene.add(floorRing);

    // Ambient floating dust motes via InstancedMesh
    const moteCount = 64;
    const moteGeo = new THREE.OctahedronGeometry(0.028, 0);
    const moteMat = new THREE.MeshStandardMaterial({
      color: 0xf1cc7b,
      emissive: 0xd4a853,
      emissiveIntensity: 0.65,
      roughness: 0.35,
      metalness: 0.4,
    });
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    const moteSeeds: { radius: number; angle: number; y: number; speed: number; scale: number }[] = [];
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < moteCount; i++) {
      moteSeeds.push({
        radius: 2.1 + rand() * 3.1,
        angle: rand() * Math.PI * 2,
        y: 0.4 + rand() * 3.8,
        speed: 0.08 + rand() * 0.16,
        scale: 0.45 + rand() * 1.1,
      });
    }
    motes.frustumCulled = false;
    scene.add(motes);

    let currentPreset: ModelPresetId = stateRef.current.preset;
    let currentFinish: FinishId = stateRef.current.finish;
    let monument: MonumentRig = createMonument(currentPreset, mats);
    scene.add(monument.group);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 12;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.update();

    let camResetting = false;
    const onControlStart = () => {
      camResetting = false;
    };
    controls.addEventListener('start', onControlStart);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      if (!isSoftwareGl) renderer.compile(scene, camera);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 110);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      if (!prefersReduced) {
        elapsed += delta;
      }

      // Sync preset swap
      if (stateRef.current.preset !== currentPreset) {
        scene.remove(monument.group);
        monument.dispose();
        currentPreset = stateRef.current.preset;
        monument = createMonument(currentPreset, mats);
        scene.add(monument.group);
      }

      // Sync material finish
      if (stateRef.current.finish !== currentFinish) {
        currentFinish = stateRef.current.finish;
        applyFinishToMaterials(mats, currentFinish);
      }

      // Camera reset request
      if (stateRef.current.resetSignal !== stateRef.current.lastResetSignal) {
        stateRef.current.lastResetSignal = stateRef.current.resetSignal;
        camResetting = true;
      }
      if (camResetting) {
        const k = isSoftwareGl ? 1 : 1 - Math.exp(-7 * delta);
        camera.position.lerp(defaultCamPos, k);
        controls.target.lerp(defaultTarget, k);
        if (camera.position.distanceTo(defaultCamPos) < 0.03) {
          camera.position.copy(defaultCamPos);
          controls.target.copy(defaultTarget);
          camResetting = false;
        }
      }

      // Smooth explode interpolation
      stateRef.current.explodeCurrent = isSoftwareGl
        ? stateRef.current.explodeTarget
        : THREE.MathUtils.damp(
            stateRef.current.explodeCurrent,
            stateRef.current.explodeTarget,
            7,
            delta
          );

      const ex = stateRef.current.explodeCurrent;
      for (let i = 0; i < monument.explodables.length; i++) {
        const part = monument.explodables[i];
        _vec3.copy(part.offset).multiplyScalar(ex);
        part.object.position.copy(part.basePos).add(_vec3);
      }

      // Monument continuous graceful motion
      if (!prefersReduced) {
        monument.group.rotation.y = Math.sin(elapsed * 0.22) * 0.14 + elapsed * 0.16;
        if (monument.animated.ringOuter) {
          monument.animated.ringOuter.rotation.y = elapsed * 0.42;
          monument.animated.ringOuter.rotation.z = Math.sin(elapsed * 0.35) * 0.24;
        }
        if (monument.animated.ringMid) {
          monument.animated.ringMid.rotation.x = elapsed * 0.55;
          monument.animated.ringMid.rotation.z = -elapsed * 0.31;
        }
        if (monument.animated.ringInner) {
          monument.animated.ringInner.rotation.y = -elapsed * 0.68;
          monument.animated.ringInner.rotation.x = Math.cos(elapsed * 0.5) * 0.4;
        }
        if (monument.animated.core) {
          monument.animated.core.rotation.y = elapsed * 0.52;
        }
        if (monument.animated.crown) {
          monument.animated.crown.rotation.y = -elapsed * 0.4;
        }
        monument.animated.orbiters.forEach((orb, idx) => {
          const ud = orb.userData;
          const a = ud.angle + elapsed * (0.48 + idx * 0.14);
          const rad = ud.radius + ex * 0.65;
          orb.position.set(
            Math.cos(a) * rad,
            ud.yOffset + Math.sin(elapsed * 0.9 + idx) * 0.18,
            Math.sin(a) * rad
          );
          orb.rotation.y = elapsed * 0.8;
          orb.rotation.x = elapsed * 0.4;
        });
      } else {
        monument.animated.orbiters.forEach((orb) => {
          const ud = orb.userData;
          const rad = ud.radius + ex * 0.65;
          orb.position.set(Math.cos(ud.angle) * rad, ud.yOffset, Math.sin(ud.angle) * rad);
        });
      }

      // Ambient motes update
      for (let i = 0; i < moteCount; i++) {
        const s = moteSeeds[i];
        const a = s.angle + elapsed * s.speed;
        _dummy.position.set(
          Math.cos(a) * s.radius,
          s.y + Math.sin(elapsed * 0.65 + i) * 0.22,
          Math.sin(a) * s.radius
        );
        _dummy.rotation.set(elapsed * 0.5 + i, elapsed * 0.35 + i, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        motes.setMatrixAt(i, _dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Kick off loop
    tick();

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      monument.dispose();
      mats.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      floorRingGeo.dispose();
      floorRingMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        className="w-full h-full flex items-center justify-center rounded-2xl bg-[#11151E] border border-white/10"
        data-testid="scene-3d-fallback"
      >
        <img
          src="/src/assets/images/showcase_arch_sculpture_1797632207176.jpg"
          alt="منحوتة معمارية ثلاثية الأبعاد باللون الذهبي والأوبسيديان"
          className="w-full h-full object-cover rounded-2xl"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="scene-3d-canvas"
      data-preset={preset}
      data-finish={finish}
      data-explode={explodeFactor.toFixed(2)}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
    />
  );
}
