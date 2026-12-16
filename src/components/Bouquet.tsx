"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import { GIFT_CONFIG } from "@/config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { createSeededRng, randomRange } from "@/utils/prng";

interface BouquetProps {
  onBloomComplete: () => void;
  onRoseTap?: () => void;
  intensifyGlow?: boolean;
}

interface AnimatedPetal {
  pivot: THREE.Group;
  closedRotX: number;
  openRotX: number;
  startTime: number;
  duration: number;
}

interface AnimatedPart {
  obj: THREE.Object3D;
  startTime: number;
  duration: number;
  targetScale: THREE.Vector3;
  startScale: THREE.Vector3;
  targetRotZ?: number;
  startRotZ?: number;
}

interface DriftingPetal {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  phase: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

/**
 * Builds a sculpted 3D rose petal with cupped curvature, curled tip,
 * and vertex-color gradient from deep rose at base to soft blush at rim.
 */
function buildRosePetalGeometry(width = 0.42, height = 0.56): THREE.BufferGeometry {
  const segU = 10;
  const segV = 12;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color(GIFT_CONFIG.colors.roseDeep);
  const cMid = new THREE.Color(GIFT_CONFIG.colors.roseMid);
  const cTip = new THREE.Color(GIFT_CONFIG.colors.roseBlush);
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 (base) -> 1 (tip)
    // Teardrop / heart-like petal silhouette
    const envelope = Math.sin(Math.pow(v, 0.72) * Math.PI) * (0.45 + 0.55 * v);
    const y = v * height;

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1; // -1 -> 1
      const x = u * (width * 0.5) * envelope;

      // Cup inward around the flower center, then curl outward softly at tip
      const cup = -0.11 * Math.sin(v * Math.PI) * (1 - u * u * 0.85);
      const tipCurl = v > 0.68 ? Math.pow((v - 0.68) / 0.32, 2) * 0.085 : 0;
      const z = cup + tipCurl;

      positions.push(x, y, z);

      if (v < 0.45) {
        tmpColor.lerpColors(cBase, cMid, v / 0.45);
      } else {
        tmpColor.lerpColors(cMid, cTip, (v - 0.45) / 0.55);
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a cupped 3D tulip petal with pale-pink rim to deep-pink base vertex colors.
 */
function buildTulipPetalGeometry(width = 0.34, height = 0.72): THREE.BufferGeometry {
  const segU = 8;
  const segV = 12;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color(GIFT_CONFIG.colors.tulipDeep);
  const cMid = new THREE.Color("#f578a1");
  const cTip = new THREE.Color(GIFT_CONFIG.colors.tulipPale);
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const envelope = Math.sin(Math.pow(v, 0.8) * Math.PI) * 0.95 + 0.08 * (1 - v);
    const y = v * height;

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const x = u * (width * 0.5) * envelope;
      const cup = -0.14 * Math.sin(v * Math.PI) * (1 - u * u * 0.9);
      const z = cup;

      positions.push(x, y, z);

      if (v < 0.4) {
        tmpColor.lerpColors(cBase, cMid, v / 0.4);
      } else {
        tmpColor.lerpColors(cMid, cTip, (v - 0.4) / 0.6);
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a curved 3D leaf geometry.
 */
function buildLeafGeometry(width = 0.24, length = 0.58): THREE.BufferGeometry {
  const segU = 6;
  const segV = 8;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const w = Math.sin(v * Math.PI) * width * 0.5;
    const y = v * length;
    const arch = Math.sin(v * Math.PI) * 0.08 - v * v * 0.12;

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const x = u * w;
      const z = arch - Math.abs(u) * 0.03;
      positions.push(x, y, z);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export function Bouquet({
  onBloomComplete,
  onRoseTap,
  intensifyGlow = false,
}: BouquetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const intensifyRef = useRef(intensifyGlow);
  const onRoseTapRef = useRef(onRoseTap);
  const completedRef = useRef(false);

  useEffect(() => {
    intensifyRef.current = intensifyGlow;
  }, [intensifyGlow]);

  useEffect(() => {
    onRoseTapRef.current = onRoseTap;
  }, [onRoseTap]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      // Graceful fallback if WebGL is unavailable
      if (!completedRef.current) {
        completedRef.current = true;
        onBloomComplete();
      }
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight * 0.72;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isMobile = width < 640;

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 1.35, isMobile ? 6.4 : 5.6);
    camera.lookAt(0, 0.95, 0);

    // Cinematic lighting
    const hemiLight = new THREE.HemisphereLight(0xffdce8, 0x1d0f28, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4f8, 1.65);
    keyLight.position.set(-2.5, 4.5, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb8c6ff, 0.9);
    rimLight.position.set(3.2, 3.0, -3.5);
    scene.add(rimLight);

    const heartGlow = new THREE.PointLight(0xff8fb3, 2.2, 9);
    heartGlow.position.set(0, 1.4, 1.2);
    scene.add(heartGlow);

    // Shared geometries & materials (disposed on unmount)
    const disposables: Array<{ dispose: () => void }> = [];
    const rosePetalGeo = buildRosePetalGeometry(0.42, 0.56);
    const tulipPetalGeo = buildTulipPetalGeometry(0.35, 0.74);
    const leafGeo = buildLeafGeometry(0.24, 0.56);
    const thornGeo = new THREE.ConeGeometry(0.022, 0.08, 6);
    const pearlGeo = new THREE.SphereGeometry(0.036, 8, 8);
    disposables.push(rosePetalGeo, tulipPetalGeo, leafGeo, thornGeo, pearlGeo);

    const rosePetalMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.42,
      metalness: 0.02,
      sheen: 0.75,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color("#ffe5ee"),
      side: THREE.DoubleSide,
    });

    const tulipPetalMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.36,
      metalness: 0.02,
      sheen: 0.65,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color("#fff0f5"),
      side: THREE.DoubleSide,
    });

    const stemMat = new THREE.MeshStandardMaterial({
      color: GIFT_CONFIG.colors.stemGreen,
      roughness: 0.65,
    });

    const leafMat = new THREE.MeshStandardMaterial({
      color: GIFT_CONFIG.colors.stemHighlight,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });

    const pearlMat = new THREE.MeshStandardMaterial({
      color: "#fff7fa",
      emissive: "#ffd1dc",
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });

    const ribbonMat = new THREE.MeshStandardMaterial({
      color: "#b82954",
      roughness: 0.35,
      metalness: 0.15,
    });

    disposables.push(
      rosePetalMat,
      tulipPetalMat,
      stemMat,
      leafMat,
      pearlMat,
      ribbonMat
    );

    const bouquetGroup = new THREE.Group();
    bouquetGroup.position.set(0, -1.1, 0);
    scene.add(bouquetGroup);

    const animatedPetals: AnimatedPetal[] = [];
    const animatedParts: AnimatedPart[] = [];
    const roseHitTargets: THREE.Object3D[] = [];

    // Helper: create a procedural 3D Rose
    const addRose = (opts: {
      seed: number;
      target: THREE.Vector3;
      scale: number;
      delay: number;
      tiltX?: number;
      tiltZ?: number;
    }) => {
      const rng = createSeededRng(opts.seed);
      const startPt = new THREE.Vector3(0, 0, 0);
      const midPt = new THREE.Vector3(
        opts.target.x * 0.45 + randomRange(rng, -0.15, 0.15),
        opts.target.y * 0.52,
        opts.target.z * 0.45 + randomRange(rng, -0.12, 0.12)
      );
      const curve = new THREE.CatmullRomCurve3([startPt, midPt, opts.target]);
      const stemGeo = new THREE.TubeGeometry(curve, 16, 0.032 * opts.scale, 8, false);
      disposables.push(stemGeo);

      const stemHolder = new THREE.Group();
      const stemMesh = new THREE.Mesh(stemGeo, stemMat);
      stemHolder.add(stemMesh);

      // Thorns along stem
      for (const tVal of [0.35, 0.65]) {
        const pt = curve.getPoint(tVal);
        const thorn = new THREE.Mesh(thornGeo, stemMat);
        thorn.position.copy(pt);
        thorn.rotation.z = tVal > 0.5 ? -0.9 : 0.9;
        stemHolder.add(thorn);
      }

      // 2 Unfurling leaves
      for (let li = 0; li < 2; li++) {
        const tVal = li === 0 ? 0.42 : 0.64;
        const pt = curve.getPoint(tVal);
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.position.copy(pt);
        leaf.rotation.set(
          0.35,
          li === 0 ? -0.6 : 2.5,
          li === 0 ? 0.9 : -0.9
        );
        const targetS = new THREE.Vector3(opts.scale, opts.scale, opts.scale);
        leaf.scale.set(0.01, 0.01, 0.01);
        stemHolder.add(leaf);
        animatedParts.push({
          obj: leaf,
          startTime: opts.delay + 0.4 + li * 0.2,
          duration: 0.75,
          startScale: new THREE.Vector3(0.01, 0.01, 0.01),
          targetScale: targetS,
        });
      }

      stemHolder.scale.set(1, 0.01, 1);
      bouquetGroup.add(stemHolder);
      animatedParts.push({
        obj: stemHolder,
        startTime: opts.delay,
        duration: 1.05,
        startScale: new THREE.Vector3(1, 0.01, 1),
        targetScale: new THREE.Vector3(1, 1, 1),
      });

      // Rose Head
      const head = new THREE.Group();
      head.position.copy(opts.target);
      head.rotation.set(
        (opts.tiltX ?? 0.22) + randomRange(rng, -0.08, 0.08),
        randomRange(rng, 0, Math.PI * 2),
        (opts.tiltZ ?? 0) + randomRange(rng, -0.06, 0.06)
      );
      head.userData.isRose = true;
      roseHitTargets.push(head);

      const headScale = opts.scale * randomRange(rng, 0.94, 1.08);
      head.scale.set(0.01, 0.01, 0.01);
      bouquetGroup.add(head);

      animatedParts.push({
        obj: head,
        startTime: opts.delay + 0.55,
        duration: 0.85,
        startScale: new THREE.Vector3(0.01, 0.01, 0.01),
        targetScale: new THREE.Vector3(headScale, headScale, headScale),
      });

      // Sepals
      for (let s = 0; s < 5; s++) {
        const sep = new THREE.Mesh(leafGeo, stemMat);
        sep.scale.set(0.32, 0.32, 0.32);
        sep.rotation.y = (s / 5) * Math.PI * 2;
        sep.rotation.x = 1.25;
        head.add(sep);
      }

      // Layered spiral rose petals (inner -> mid -> outer)
      const layers = [
        { count: 4, radius: 0.04, openRotX: 0.32, closedRotX: 0.06, scale: 0.58, delay: 0.7 },
        { count: 6, radius: 0.08, openRotX: 0.68, closedRotX: 0.12, scale: 0.82, delay: 0.95 },
        { count: Math.floor(randomRange(rng, 6, 7.99)), radius: 0.12, openRotX: 1.08, closedRotX: 0.18, scale: 1.02, delay: 1.2 },
      ];

      layers.forEach((layer, lIdx) => {
        for (let i = 0; i < layer.count; i++) {
          const angle = (i / layer.count) * Math.PI * 2 + lIdx * 0.52;
          const ringGroup = new THREE.Group();
          ringGroup.rotation.y = angle;

          const pivot = new THREE.Group();
          pivot.position.set(0, 0, layer.radius);
          pivot.rotation.x = layer.closedRotX;

          const petal = new THREE.Mesh(rosePetalGeo, rosePetalMat);
          petal.scale.set(layer.scale, layer.scale, layer.scale);
          pivot.add(petal);
          ringGroup.add(pivot);
          head.add(ringGroup);

          animatedPetals.push({
            pivot,
            closedRotX: layer.closedRotX,
            openRotX: layer.openRotX + randomRange(rng, -0.06, 0.08),
            startTime: opts.delay + layer.delay + i * 0.06,
            duration: 0.95,
          });
        }
      });
    };

    // Helper: create a procedural 3D Tulip
    const addTulip = (opts: {
      seed: number;
      target: THREE.Vector3;
      scale: number;
      delay: number;
      tiltZ?: number;
    }) => {
      const rng = createSeededRng(opts.seed);
      const startPt = new THREE.Vector3(0, 0, 0);
      const midPt = new THREE.Vector3(
        opts.target.x * 0.42 + randomRange(rng, -0.1, 0.1),
        opts.target.y * 0.55,
        opts.target.z * 0.42
      );
      const curve = new THREE.CatmullRomCurve3([startPt, midPt, opts.target]);
      const stemGeo = new THREE.TubeGeometry(curve, 16, 0.034 * opts.scale, 8, false);
      disposables.push(stemGeo);

      const stemHolder = new THREE.Group();
      stemHolder.add(new THREE.Mesh(stemGeo, stemMat));

      // Broad tulip leaf
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(opts.target.x * 0.12, 0.35, 0.05);
      leaf.scale.set(1.25 * opts.scale, 1.85 * opts.scale, 1.2 * opts.scale);
      leaf.rotation.set(0.25, opts.target.x >= 0 ? -0.4 : 2.7, opts.target.x >= 0 ? -0.28 : 0.28);
      stemHolder.add(leaf);

      stemHolder.scale.set(1, 0.01, 1);
      bouquetGroup.add(stemHolder);
      animatedParts.push({
        obj: stemHolder,
        startTime: opts.delay,
        duration: 1.1,
        startScale: new THREE.Vector3(1, 0.01, 1),
        targetScale: new THREE.Vector3(1, 1, 1),
      });

      // Tulip Cup Head
      const head = new THREE.Group();
      head.position.copy(opts.target);
      head.rotation.set(0.18, randomRange(rng, 0, Math.PI), opts.tiltZ ?? 0);
      const headScale = opts.scale * randomRange(rng, 0.94, 1.06);
      head.scale.set(0.01, 0.01, 0.01);
      bouquetGroup.add(head);

      animatedParts.push({
        obj: head,
        startTime: opts.delay + 0.6,
        duration: 0.8,
        startScale: new THREE.Vector3(0.01, 0.01, 0.01),
        targetScale: new THREE.Vector3(headScale, headScale, headScale),
      });

      // 6 overlapping cupped petals (3 inner, 3 outer)
      for (let i = 0; i < 6; i++) {
        const isOuter = i >= 3;
        const angle = ((i % 3) / 3) * Math.PI * 2 + (isOuter ? Math.PI / 3 : 0);
        const ring = new THREE.Group();
        ring.rotation.y = angle;

        const pivot = new THREE.Group();
        pivot.position.set(0, 0, isOuter ? 0.06 : 0.035);
        const closedRotX = isOuter ? 0.06 : 0.02;
        const openRotX = isOuter ? 0.42 : 0.26;
        pivot.rotation.x = closedRotX;

        const petal = new THREE.Mesh(tulipPetalGeo, tulipPetalMat);
        pivot.add(petal);
        ring.add(pivot);
        head.add(ring);

        animatedPetals.push({
          pivot,
          closedRotX,
          openRotX,
          startTime: opts.delay + 0.9 + i * 0.07,
          duration: 1.05,
        });
      }
    };

    // Helper: Baby's breath delicate sprays
    const addBabysBreath = (target: THREE.Vector3, delay: number) => {
      const cluster = new THREE.Group();
      cluster.position.copy(target);
      for (let i = 0; i < 7; i++) {
        const sphere = new THREE.Mesh(pearlGeo, pearlMat);
        sphere.position.set(
          (Math.sin(i * 2.1) * 0.22),
          (Math.cos(i * 1.7) * 0.16),
          (Math.sin(i * 3.3) * 0.18)
        );
        sphere.scale.setScalar(0.65 + (i % 3) * 0.25);
        cluster.add(sphere);
      }
      cluster.scale.set(0.01, 0.01, 0.01);
      bouquetGroup.add(cluster);
      animatedParts.push({
        obj: cluster,
        startTime: delay,
        duration: 0.85,
        startScale: new THREE.Vector3(0.01, 0.01, 0.01),
        targetScale: new THREE.Vector3(1, 1, 1),
      });
    };

    // STAGE 1: Centerpiece Hero Pink Rose
    addRose({
      seed: 77,
      target: new THREE.Vector3(0, 2.55, 0.25),
      scale: 1.18,
      delay: 0.15,
      tiltX: 0.35,
    });

    // STAGE 2: Flanking Pink Tulips
    addTulip({
      seed: 101,
      target: new THREE.Vector3(-0.92, 2.25, -0.05),
      scale: 0.98,
      delay: 2.2,
      tiltZ: 0.22,
    });
    addTulip({
      seed: 102,
      target: new THREE.Vector3(0.92, 2.25, -0.05),
      scale: 0.98,
      delay: 2.45,
      tiltZ: -0.22,
    });

    // STAGE 3: Full Bouquet (staggered roses, tulips, baby's breath, ribbon)
    addRose({
      seed: 301,
      target: new THREE.Vector3(-0.68, 2.85, -0.28),
      scale: 0.9,
      delay: 4.15,
      tiltX: 0.28,
      tiltZ: 0.18,
    });
    addRose({
      seed: 302,
      target: new THREE.Vector3(0.68, 2.85, -0.28),
      scale: 0.9,
      delay: 4.35,
      tiltX: 0.28,
      tiltZ: -0.18,
    });
    addRose({
      seed: 303,
      target: new THREE.Vector3(-0.55, 1.92, 0.48),
      scale: 0.88,
      delay: 4.65,
      tiltX: 0.48,
      tiltZ: 0.16,
    });
    addRose({
      seed: 304,
      target: new THREE.Vector3(0.55, 1.92, 0.48),
      scale: 0.88,
      delay: 4.85,
      tiltX: 0.48,
      tiltZ: -0.16,
    });
    addTulip({
      seed: 201,
      target: new THREE.Vector3(-1.28, 2.58, -0.32),
      scale: 0.86,
      delay: 4.5,
      tiltZ: 0.34,
    });
    addTulip({
      seed: 202,
      target: new THREE.Vector3(1.28, 2.58, -0.32),
      scale: 0.86,
      delay: 4.75,
      tiltZ: -0.34,
    });

    // Baby's Breath Sprays
    addBabysBreath(new THREE.Vector3(-0.98, 2.88, 0.08), 5.1);
    addBabysBreath(new THREE.Vector3(0.98, 2.88, 0.08), 5.25);
    addBabysBreath(new THREE.Vector3(0, 3.12, -0.18), 5.4);
    addBabysBreath(new THREE.Vector3(-0.32, 2.15, 0.62), 5.55);
    addBabysBreath(new THREE.Vector3(0.32, 2.15, 0.62), 5.7);

    // Satin Ribbon Wrap at Bouquet Base
    const ribbonGeo = new THREE.CylinderGeometry(0.18, 0.14, 0.34, 16, 1, true);
    disposables.push(ribbonGeo);
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.position.set(0, 0.42, 0);
    ribbonMesh.scale.set(0.01, 0.01, 0.01);
    bouquetGroup.add(ribbonMesh);
    animatedParts.push({
      obj: ribbonMesh,
      startTime: 4.0,
      duration: 0.75,
      startScale: new THREE.Vector3(0.01, 0.01, 0.01),
      targetScale: new THREE.Vector3(1, 1, 1),
    });

    // Continuous 3D drifting petals (capped on mobile for 60fps)
    const driftingPetals: DriftingPetal[] = [];
    if (!reducedMotion) {
      const driftCount = isMobile ? 20 : 36;
      const driftMat = new THREE.MeshBasicMaterial({
        color: "#ffb3c9",
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      });
      disposables.push(driftMat);

      for (let i = 0; i < driftCount; i++) {
        const mesh = new THREE.Mesh(rosePetalGeo, driftMat);
        mesh.scale.setScalar(0.16 + Math.random() * 0.12);
        mesh.position.set(
          (Math.random() - 0.5) * 4.5,
          Math.random() * 4.0,
          (Math.random() - 0.5) * 2.5
        );
        scene.add(mesh);
        driftingPetals.push({
          mesh,
          vx: (Math.random() - 0.5) * 0.006,
          vy: -(0.005 + Math.random() * 0.008),
          vz: (Math.random() - 0.5) * 0.004,
          rx: (Math.random() - 0.5) * 0.025,
          ry: (Math.random() - 0.5) * 0.025,
          rz: (Math.random() - 0.5) * 0.02,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    // Raycaster for Rose-tap Easter Egg + Drag-to-tilt
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragStartX = 0;
    let dragMoved = false;
    let targetOrbitY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) dragMoved = true;
      targetOrbitY = Math.max(-0.65, Math.min(0.65, dx * 0.0045));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && !dragMoved && onRoseTapRef.current) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(roseHitTargets, true);
        if (hits.length > 0) {
          onRoseTapRef.current();
        }
      }
      isDragging = false;
      targetOrbitY = 0;
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight * 0.72;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 6.4 : 5.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    // Bloom completion timer
    const totalBloomMs = reducedMotion ? 900 : 7200;
    const completeTimer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onBloomComplete();
      }
    }, totalBloomMs);

    const startTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const elapsed = reducedMotion ? 10 : (now - startTime) / 1000;

      // Animate stems, heads, leaves, ribbon
      for (let i = 0; i < animatedParts.length; i++) {
        const p = animatedParts[i];
        const t = easeOutCubic((elapsed - p.startTime) / p.duration);
        p.obj.scale.lerpVectors(p.startScale, p.targetScale, t);
      }

      // Animate petals unfurling
      for (let i = 0; i < animatedPetals.length; i++) {
        const ap = animatedPetals[i];
        const t = easeOutCubic((elapsed - ap.startTime) / ap.duration);
        ap.pivot.rotation.x =
          ap.closedRotX + (ap.openRotX - ap.closedRotX) * t;
      }

      // Gentle breeze sway + interactive tilt
      if (!reducedMotion) {
        bouquetGroup.rotation.z = Math.sin(elapsed * 0.85) * 0.028;
        bouquetGroup.rotation.x = Math.cos(elapsed * 0.65) * 0.018;
        bouquetGroup.rotation.y += (targetOrbitY - bouquetGroup.rotation.y) * 0.08;

        // Drifting petals
        for (let i = 0; i < driftingPetals.length; i++) {
          const dp = driftingPetals[i];
          dp.mesh.position.x += dp.vx + Math.sin(elapsed * 1.1 + dp.phase) * 0.003;
          dp.mesh.position.y += dp.vy;
          dp.mesh.position.z += dp.vz;
          dp.mesh.rotation.x += dp.rx;
          dp.mesh.rotation.y += dp.ry;
          dp.mesh.rotation.z += dp.rz;

          if (dp.mesh.position.y < -1.6) {
            dp.mesh.position.y = 3.6;
            dp.mesh.position.x = (Math.random() - 0.5) * 4.5;
          }
        }
      }

      // Intensify bouquet heart glow in Finale
      const targetIntensity = intensifyRef.current ? 3.8 : 2.2;
      heartGlow.intensity += (targetIntensity - heartGlow.intensity) * 0.05;

      renderer.render(scene, camera);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    if (reducedMotion) {
      animate(performance.now());
    } else {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      clearTimeout(completeTimer);
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      resizeObserver.disconnect();

      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onBloomComplete, reducedMotion]);

  return (
    <div className="relative flex h-full w-full items-end justify-center">
      {/* Soft glowing halo behind the 3D bouquet */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{
          opacity: intensifyGlow ? 0.95 : 0.65,
          scale: intensifyGlow ? 1.15 : 1,
        }}
        transition={{ duration: 1.8, ease: "easeOut" }}
        className="pointer-events-none absolute bottom-[14%] left-1/2 z-0 h-[320px] w-[320px] -translate-x-1/2 rounded-full blur-3xl sm:h-[420px] sm:w-[420px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 142, 180, 0.38) 0%, rgba(217, 70, 120, 0.14) 55%, transparent 78%)",
        }}
      />

      {/* Three.js WebGL Mount */}
      <div
        ref={containerRef}
        className="relative z-10 h-full w-full touch-pan-y"
        role="img"
        aria-label="A 3D blooming bouquet of pink roses, pink tulips, and baby's breath"
      />
    </div>
  );
}
