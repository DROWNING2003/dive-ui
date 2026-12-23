"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as React from "react";
import * as THREE from "three";

export interface HelmetModelProps {
  /** Scroll progress 0..1 driven by GSAP ScrollTrigger */
  scrollProgressRef: React.MutableRefObject<number>;
  /** Environment reflection multiplier */
  envIntensity?: number;
  /** Warm visor glow multiplier */
  visorGlowIntensity?: number;
}

const BUBBLE_COUNT = 68;

/**
 * Thin-film Fresnel underwater bubble shader:
 * Transparent center + crisp specular crescent highlights + warm/cyan rim refraction
 * matching real underwater photography in the reference video.
 */
function createBubbleMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;

      void main() {
        vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        mat3 normalMat = mat3(modelMatrix * instanceMatrix);
        vNormal = normalize(normalMat * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewDir);
        float NdotV = clamp(dot(N, V), 0.0, 1.0);

        // Crisp thin-walled Fresnel rim
        float fresnel = pow(1.0 - NdotV, 2.8);

        // Top-left cool caustic key light & inner warm visor bounce light
        vec3 L1 = normalize(vec3(-0.55, 0.78, 0.65));
        vec3 L2 = normalize(vec3(0.45, -0.35, 0.82));
        vec3 H1 = normalize(L1 + V);
        vec3 H2 = normalize(L2 + V);

        float spec1 = pow(max(dot(N, H1), 0.0), 56.0);
        float spec2 = pow(max(dot(N, H2), 0.0), 28.0) * 0.55;

        // Warm gold bounce near center visor, cool cyan-white outer rim
        float visorProximity = exp(-length(vWorldPos.xy - vec2(0.0, 0.15)) * 1.35);
        vec3 rimCool = vec3(0.76, 0.91, 0.97);
        vec3 rimWarm = vec3(1.0, 0.88, 0.68);
        vec3 rimColor = mix(rimCool, rimWarm, visorProximity * 0.65);

        vec3 color = rimColor * (fresnel * 1.15) + vec3(1.0, 0.99, 0.95) * (spec1 * 1.65 + spec2);
        float alpha = clamp(fresnel * 0.82 + spec1 * 0.95 + spec2 * 0.5 + 0.03, 0.0, 0.96);

        gl_FragColor = vec4(color, alpha);
      }
    `,
  });
}

/**
 * Warm frosted inner visor chamber shader with subtle drifting internal caustic clouds & soft amber vignette.
 */
function createVisorGlowMaterial(intensity: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: intensity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        // Rounded-rectangle superellipse vignette matching visor frame
        float dist = pow(abs(p.x), 2.6) + pow(abs(p.y), 2.6);
        float vig = smoothstep(1.38, 0.12, dist);

        // Subtle frosted glass cloudiness & slow upward warm convection
        float cloud = fbm(vUv * 4.2 + vec2(0.0, -uTime * 0.12));
        float fine = noise(vUv * 24.0) * 0.05;

        vec3 deepAmber = vec3(0.74, 0.56, 0.36);
        vec3 warmCream = vec3(1.0, 0.94, 0.81);
        vec3 hotCore = vec3(1.0, 0.98, 0.90);

        float luminance = clamp(vig * (0.82 + 0.24 * cloud) + fine, 0.0, 1.0);
        vec3 col = mix(deepAmber, warmCream, smoothstep(0.08, 0.72, luminance));
        col = mix(col, hotCore, smoothstep(0.65, 1.0, luminance) * 0.65);

        // Subtle glass specular sheen on top
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewDir);
        vec3 H = normalize(normalize(vec3(0.35, 0.65, 0.8)) + V);
        float spec = pow(max(dot(N, H), 0.0), 32.0) * 0.35;

        gl_FragColor = vec4(col * uIntensity + spec, 1.0);
      }
    `,
  });
}

function UnderwaterBubbles() {
  const meshRef = React.useRef<THREE.InstancedMesh>(null);
  const dummy = React.useMemo(() => new THREE.Object3D(), []);
  const bubbleMat = React.useMemo(() => createBubbleMaterial(), []);

  const seeds = React.useMemo(
    () =>
      Array.from({ length: BUBBLE_COUNT }, (_, i) => {
        // 1) Valve exhalation burst stream from lower-left exhaust valve (x ~ -0.88, y ~ -0.25)
        // 2) Twin rising plumes flanking left & right of helmet
        // 3) Micro-bubbles drifting across the warm glowing visor
        const isValveExhale = i < 16;
        const inFrontOfVisor = !isValveExhale && i % 6 === 0;
        const side = i % 2 === 0 ? -1 : 1;
        const spreadX = (((i * 37) % 100) / 100 - 0.5) * 0.55;
        const spreadZ = (((i * 71) % 100) / 100 - 0.5) * 0.5;

        const x = isValveExhale
          ? -0.88 + (((i * 19) % 100) / 100 - 0.35) * 0.28
          : inFrontOfVisor
            ? (((i * 43) % 100) / 100 - 0.5) * 0.62
            : side * (0.78 + (((i * 29) % 100) / 100) * 0.48) + spreadX * 0.4;
        const z = isValveExhale
          ? 0.24 + (((i * 23) % 100) / 100 - 0.5) * 0.22
          : inFrontOfVisor
            ? 0.96 + (((i * 17) % 100) / 100) * 0.16
            : spreadZ;
        const baseScale = isValveExhale
          ? 0.024 + (((i * 41) % 100) / 100) * 0.048
          : inFrontOfVisor
            ? 0.02 + (((i * 23) % 100) / 100) * 0.034
            : 0.03 + Math.pow(((i * 31) % 100) / 100, 1.6) * 0.082;

        return {
          isValveExhale,
          x,
          z,
          yOffset: ((i * 53) % 100) / 100,
          speed: isValveExhale
            ? 0.2 + (((i * 17) % 100) / 100) * 0.14
            : 0.13 + (((i * 19) % 100) / 100) * 0.16,
          scale: baseScale,
          wobbleFreq: 1.15 + ((i * 13) % 10) * 0.17,
          wobbleAmp: isValveExhale ? 0.055 : 0.035 + ((i * 7) % 10) * 0.007,
        };
      }),
    [],
  );

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.getElapsedTime();
    bubbleMat.uniforms.uTime.value = t;
    // Rhythmic diver exhalation pulse (~4.4s breathing cycle)
    const exhalePulse = 0.55 + 0.45 * Math.max(0, Math.sin(t * 1.42));

    for (let i = 0; i < BUBBLE_COUNT; i++) {
      const s = seeds[i];
      const progress = (t * s.speed + s.yOffset) % 1;
      const startY = s.isValveExhale ? -0.24 : -1.32;
      const travelY = s.isValveExhale ? 1.85 : 2.95;
      const y = startY + progress * travelY;
      const driftOut = s.isValveExhale ? -progress * 0.18 : 0;
      const x = s.x + driftOut + Math.sin(t * s.wobbleFreq + i) * s.wobbleAmp;
      const z = s.z + Math.cos(t * s.wobbleFreq * 0.85 + i) * s.wobbleAmp;
      const envelope = Math.sin(progress * Math.PI);
      const breathMod = s.isValveExhale ? exhalePulse : 1.0;
      const sc = s.scale * breathMod * (0.4 + 0.6 * Math.pow(envelope, 0.5));

      dummy.position.set(x, y, z);
      dummy.scale.set(sc * 1.05, sc * 0.93, sc * 1.05);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, BUBBLE_COUNT]}
      material={bubbleMat}
    >
      <sphereGeometry args={[1, 22, 22]} />
    </instancedMesh>
  );
}

/**
 * Soft optical bloom halo sprite around the warm front visor
 */
function VisorBloomHalo({ intensity = 1.0 }: { intensity?: number }) {
  const haloMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uIntensity: { value: intensity },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uIntensity;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float d = length(vec2(p.x * 0.82, p.y * 1.08));
            float glow = exp(-d * d * 4.2) * 0.28 * uIntensity;
            gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * glow, glow);
          }
        `,
      }),
    [intensity],
  );

  return (
    <mesh position={[0, 0.19, 0.96]} material={haloMat}>
      <planeGeometry args={[1.65, 1.25]} />
    </mesh>
  );
}

export function HelmetModel({
  scrollProgressRef,
  envIntensity = 1.45,
  visorGlowIntensity = 1.15,
}: HelmetModelProps) {
  const groupRef = React.useRef<THREE.Group>(null);
  const { nodes, materials } = useGLTF("/brand/dive-helmet.glb") as unknown as {
    nodes: Record<string, THREE.Mesh>;
    materials: Record<string, THREE.MeshStandardMaterial>;
  };

  const visorMat = React.useMemo(
    () => createVisorGlowMaterial(visorGlowIntensity),
    [visorGlowIntensity],
  );

  // Preserve embedded spun-bronze PBR maps at 100% fidelity and boost HDRI reflections!
  React.useEffect(() => {
    for (const mat of Object.values(materials)) {
      if (!mat) continue;
      mat.envMapIntensity = envIntensity;
      mat.needsUpdate = true;
    }
  }, [materials, envIntensity]);

  // Smooth mouse parallax + GSAP scroll-driven dive & rotation (with natural Mark V tilt from video!)
  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    visorMat.uniforms.uTime.value = t;
    // Slow, calm diver respiration glow inside the helmet visor
    visorMat.uniforms.uIntensity.value =
      visorGlowIntensity * (0.94 + 0.08 * Math.sin(t * 1.42));
    const group = groupRef.current;
    if (!group) return;

    const scroll = scrollProgressRef.current;
    const targetRotY = state.pointer.x * 0.34 + scroll * Math.PI * 0.55 - 0.12;
    const targetRotX = -state.pointer.y * 0.2 + scroll * 0.3 + 0.05;
    const targetRotZ = -0.055 + state.pointer.x * -0.04;
    const targetY = -0.06 - scroll * 0.55;

    const lerpFactor = Math.min(1, delta * 4.5);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, lerpFactor);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, lerpFactor);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, lerpFactor);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, lerpFactor);
  });

  const meshEntries = React.useMemo(
    () =>
      Object.entries(nodes).filter(
        ([, node]) => node && (node as THREE.Mesh).isMesh && node.geometry,
      ),
    [nodes],
  );

  return (
    <group ref={groupRef} scale={0.98} dispose={null}>
      {meshEntries.map(([name, mesh]) => {
        if (name === "VisorGlass") {
          // Skip extra glass shell over our custom shader visor so the warm cloudy Fresnel visor stays razor-crisp
          return null;
        }
        if (name === "VisorInnerGlow") {
          return (
            <mesh
              key={name}
              geometry={mesh.geometry}
              material={visorMat}
              position={mesh.position}
              rotation={mesh.rotation}
              scale={mesh.scale}
            />
          );
        }

        return (
          <mesh
            key={name}
            geometry={mesh.geometry}
            material={mesh.material}
            position={mesh.position}
            rotation={mesh.rotation}
            scale={mesh.scale}
            castShadow
            receiveShadow
          />
        );
      })}

      {/* Soft optical bloom spill over the brass visor bezel */}
      <VisorBloomHalo intensity={visorGlowIntensity} />

      {/* Warm internal visor bounce light onto surrounding brass rim */}
      <pointLight
        position={[0, 0.18, 1.05]}
        color="#ffdba0"
        intensity={2.4}
        distance={2.6}
        decay={2}
      />

      {/* Thin-film Fresnel rising underwater bubbles */}
      <UnderwaterBubbles />
    </group>
  );
}

useGLTF.preload("/brand/dive-helmet.glb");
