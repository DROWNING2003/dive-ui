"use client";

import { Environment, Float, PresentationControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useTheme } from "next-themes";
import * as React from "react";
import * as THREE from "three";
import { HelmetModel } from "./helmet-model";

gsap.registerPlugin(ScrollTrigger);

function UnderwaterCausticBackdrop() {
  const mat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;

          float causticPattern(vec2 uv, float t) {
            vec2 p = mod(uv * 6.2831853, 6.2831853) - 250.0;
            vec2 i = p;
            float c = 1.0;
            float inten = 0.005;
            for (int n = 0; n < 4; n++) {
              float nt = t * (1.0 - (3.2 / float(n + 1)));
              i = p + vec2(
                cos(nt - i.x) + sin(nt + i.y),
                sin(nt - i.y) + cos(nt + i.x)
              );
              c += 1.0 / length(vec2(
                p.x / (sin(i.x + nt) / inten),
                p.y / (cos(i.y + nt) / inten)
              ));
            }
            c /= 4.0;
            c = 1.17 - pow(c, 1.4);
            return pow(abs(c), 7.5);
          }

          void main() {
            vec2 centered = vUv * 2.0 - 1.0;
            // Soft wide radial falloff so edges melt completely into page background
            float radialMask = smoothstep(0.96, 0.12, length(centered));

            vec2 floorUv = vec2(centered.x / (1.35 - vUv.y * 0.65), vUv.y * 1.6);
            float c1 = causticPattern(floorUv * 0.55, uTime * 0.35);
            float c2 = causticPattern(floorUv * 0.42 + 0.3, -uTime * 0.25);
            float caustics = clamp((c1 + c2) * 0.55, 0.0, 1.0);

            float floorFade = smoothstep(0.62, 0.04, vUv.y);
            float rays = pow(max(0.0, 1.0 - abs(centered.x * 0.8 + (1.0 - vUv.y) * 0.35)), 4.0) * smoothstep(0.2, 1.0, vUv.y) * 0.14;

            vec3 causticTint = vec3(0.30, 0.60, 0.68);
            vec3 col = causticTint * (caustics * floorFade * 0.36 + rays);
            float alpha = radialMask * (caustics * floorFade * 0.28 + rays * 0.5);

            gl_FragColor = vec4(col, alpha);
          }
        `,
      }),
    [],
  );

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  return (
    <mesh position={[0, -0.1, -1.8]} material={mat}>
      <planeGeometry args={[7.2, 7.2]} />
    </mesh>
  );
}

export function HeroHelmetScene() {
  const { resolvedTheme } = useTheme();
  const scrollProgressRef = React.useRef(0);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);

    let lenis: Lenis | null = null;
    let rafId = 0;

    if (!mq.matches) {
      lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
      });
      lenis.on("scroll", ScrollTrigger.update);

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const trigger = ScrollTrigger.create({
      start: 0,
      end: () => Math.max(600, window.innerHeight * 0.9),
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    return () => {
      mq.removeEventListener("change", onChange);
      trigger.kill();
      cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, []);

  const isDark = resolvedTheme !== "light";

  return (
    <div className="relative mx-auto flex h-[440px] w-full max-w-[640px] items-center justify-center sm:h-[520px] lg:-my-20 lg:h-[600px] lg:max-w-none">
      {/* Open, unboxed ambient ocean glow */}
      <div className="pointer-events-none absolute inset-12 rounded-full bg-cyan-900/15 blur-3xl dark:bg-cyan-400/6" />

      <div className="size-full [mask-image:radial-gradient(ellipse_78%_78%_at_50%_50%,black_62%,transparent_100%)]">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.04, 5.55], fov: 34 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.18,
          }}
        >
          <ambientLight intensity={0.26} color="#7fc8dc" />
          <directionalLight
            position={[2.6, 4.0, 3.0]}
            intensity={2.3}
            color="#d8f4fc"
          />
          <directionalLight
            position={[-3.4, 1.8, 1.2]}
            intensity={1.85}
            color="#58b9cf"
          />
          <directionalLight
            position={[1.5, -2.2, 2.2]}
            intensity={0.95}
            color="#ffd9a0"
          />

          <React.Suspense fallback={null}>
            <Environment
              files="/brand/dive-env.hdr"
              environmentIntensity={isDark ? 1.45 : 1.65}
            />

            <UnderwaterCausticBackdrop />

            <PresentationControls
              global={false}
              cursor
              snap
              speed={1.35}
              zoom={1}
              polar={[-0.32, 0.42]}
              azimuth={[-0.68, 0.68]}
            >
              <Float
                speed={reducedMotion ? 0 : 1.5}
                rotationIntensity={reducedMotion ? 0 : 0.2}
                floatIntensity={reducedMotion ? 0 : 0.36}
                floatingRange={[-0.06, 0.06]}
              >
                <HelmetModel
                  scrollProgressRef={scrollProgressRef}
                  envIntensity={isDark ? 1.45 : 1.65}
                  visorGlowIntensity={isDark ? 1.16 : 1.06}
                />
              </Float>
            </PresentationControls>
          </React.Suspense>
        </Canvas>
      </div>
    </div>
  );
}
