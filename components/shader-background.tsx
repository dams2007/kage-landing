"use client";

import { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;

  varying vec2 vUv;
  uniform float u_time;
  uniform vec3 u_resolution;
  uniform vec3 u_color;
  uniform vec3 u_bg_color;

  #define PI  3.14159265
  #define TAU 6.28318530

  float bayerDither(vec2 fragCoord) {
    float scale = 4.0;
    int x = int(mod(floor(fragCoord.x / scale), 4.0));
    int y = int(mod(floor(fragCoord.y / scale), 4.0));
    int idx = x + y * 4;
    float bayer[16];
    bayer[0]  =  0.0; bayer[1]  =  8.0; bayer[2]  =  2.0; bayer[3]  = 10.0;
    bayer[4]  = 12.0; bayer[5]  =  4.0; bayer[6]  = 14.0; bayer[7]  =  6.0;
    bayer[8]  =  3.0; bayer[9]  = 11.0; bayer[10] =  1.0; bayer[11] =  9.0;
    bayer[12] = 15.0; bayer[13] =  7.0; bayer[14] = 13.0; bayer[15] =  5.0;
    return bayer[idx] / 16.0;
  }

  // Soft shuriken silhouette — suggestive, not hard-edged
  float shurikenShape(vec2 p, float time) {
    float r = length(p);
    float a = atan(p.y, p.x);

    float sector = TAU / 3.0;

    // 3-fold rotational symmetry
    float a_sym = mod(a + PI, sector);

    // Spiral arm: center angle shifts with radius
    float spiralRate = 4.5;
    float armCenter = spiralRate * r;

    // Angular distance to arm center (wrapped within sector)
    float da = a_sym - armCenter;
    da = mod(da + sector * 0.5, sector) - sector * 0.5;

    // Arm width envelope
    float rEnv = smoothstep(0.04, 0.16, r) * smoothstep(0.48, 0.18, r);
    float armHalfWidth = 0.55 * rEnv;

    // Very soft arm edges for a suggestive look
    float arm = smoothstep(armHalfWidth + 0.12, armHalfWidth - 0.04, abs(da));

    // Soft radial bounds
    float radial = smoothstep(0.03, 0.12, r) * smoothstep(0.52, 0.35, r);

    return arm * radial;
  }

  // Flowing wave pattern from the original animation
  float wavePattern(vec2 uv, float time) {
    float t = time / 3.0;
    vec2 c = uv * 3.5 + t * 0.3;
    float k = 0.1 + cos(c.y + sin(0.148 - t)) + 2.4 * t;
    float w = 0.9 + sin(c.x + cos(0.628 + t)) - 0.7 * t;
    float d = length(c);
    float s = 7.0 * cos(d + w) * sin(k + w);
    vec3 col = 0.5 + 0.5 * cos(s + vec3(0.2, 0.5, 0.9));
    return dot(col, vec3(0.299, 0.587, 0.114));
  }

  void main() {
    vec2 fragCoord = vUv * u_resolution.xy;

    // Offset center toward the right side, shifted +100px right and -50px up
    vec2 center = vec2(u_resolution.x * 0.62 + 100.0, u_resolution.y * 0.5);
    float scale = min(u_resolution.x, u_resolution.y) * 1.19;
    vec2 sUV = (fragCoord - center) / scale;

    // Slow rotation
    float rot = u_time * 0.3;
    float ca = cos(rot), sa = sin(rot);
    vec2 rotUV = vec2(ca * sUV.x - sa * sUV.y,
                      sa * sUV.x + ca * sUV.y);

    // Soft shuriken silhouette
    float mask = shurikenShape(rotUV, u_time);

    // Flowing wave texture in screen space — constantly moving
    vec2 aspect = vec2(u_resolution.x / u_resolution.y, 1.0);
    float wave = wavePattern(vUv * aspect, u_time);

    // Wave intensity shaped by the shuriken silhouette
    float intensity = wave * mask;

    // Bayer dithering — kills bg dots with the step(0.01, intensity) guard
    float threshold = bayerDither(fragCoord);
    float bw = step(threshold, intensity) * step(0.01, intensity);

    vec3 finalColor = mix(u_bg_color, u_color, bw);
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

interface ShaderQuadProps {
  uniforms: Record<string, THREE.IUniform>;
  onReady?: () => void;
}

function ShaderQuad({ uniforms, onReady }: ShaderQuadProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { size } = useThree();
  const readyFired = useRef(false);

  useFrame((state) => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.ShaderMaterial;
    mat.uniforms.u_time.value = 0.5 * state.clock.elapsedTime;
    mat.uniforms.u_resolution.value.set(size.width, size.height, 1);

    if (!readyFired.current && onReady) {
      readyFired.current = true;
      onReady();
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.DoubleSide}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

interface ShaderBackgroundProps {
  className?: string;
  color?: string;
  backgroundColor?: string;
}

export function ShaderBackground({
  className = "",
  color = "#f2f2f2",
  backgroundColor = "#161616",
}: ShaderBackgroundProps) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const supported = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl"))
      );
      setWebglSupported(supported);
    } catch {
      setWebglSupported(false);
    }
    setMounted(true);
  }, []);

  const handleReady = useCallback(() => {
    setVisible(true);
  }, []);

  const handleError = useCallback(() => {
    console.error("ShaderBackground: Canvas creation failed");
    setError(true);
  }, []);

  const uniforms = useMemo(
    () => ({
      u_time: { value: 0 },
      u_resolution: { value: new THREE.Vector3(1, 1, 1) },
      u_color: { value: new THREE.Color(color) },
      u_bg_color: { value: new THREE.Color(backgroundColor) },
    }),
    [color, backgroundColor]
  );

  if (!mounted || !webglSupported || error) return null;

  return (
    <div
      className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${
        visible ? "opacity-100" : "opacity-0"
      } ${className}`}
    >
      <Canvas
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
          preserveDrawingBuffer: true,
          failIfMajorPerformanceCaveat: false,
        }}
        dpr={[1, 1.5]}
        frameloop="always"
        onError={handleError}
      >
        <ShaderQuad uniforms={uniforms} onReady={handleReady} />
      </Canvas>
    </div>
  );
}
