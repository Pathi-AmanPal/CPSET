/* eslint-disable react/no-unknown-property */
'use client';

import '@/lib/r3f-polyfill';
import React, { useEffect, useMemo, useRef, useState, Component, ErrorInfo, ReactNode, Suspense } from 'react';
import { Canvas, extend, useFrame } from '@react-three/fiber';
import { useGLTF, useTexture, Environment, Lightformer } from '@react-three/drei';
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';
import * as THREE from 'three';
import './Lanyard.css';

// Preload 3D card model & lanyard texture
try {
  useGLTF.preload('/card.glb');
  useTexture.preload('/lanyard.png');
} catch (e) {
  // Ignored if preloading in non-browser env
}

// Declare JSX elements for R3F meshLine
declare global {
  namespace JSX {
    interface IntrinsicElements {
      meshLineGeometry: any;
      meshLineMaterial: any;
    }
  }
}

declare module '@react-three/fiber' {
  interface ThreeElements {
    meshLineGeometry: any;
    meshLineMaterial: any;
  }
}

extend({ MeshLineGeometry, MeshLineMaterial });

class CanvasErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean; error: Error | null }> {
  state: { hasError: boolean; error: Error | null } = { hasError: false, error: null };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("3D LANYARD CANVAS ERROR STACK:", error?.stack || error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="relative w-full h-full flex flex-col items-center justify-center p-2">
          {this.props.fallback}
          <div className="mt-2 text-[10px] font-mono text-red-400/80 max-w-[280px] text-center break-words">
            {this.state.error?.message || "WebGL Error"}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// 1x1 transparent pixel
const BLANK_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const FRONT_UV_RECT = { x: 0, y: 0, w: 0.5, h: 0.755 };
const BACK_UV_RECT = { x: 0.5, y: 0, w: 0.5, h: 0.757 };

interface LanyardProps {
  position?: [number, number, number];
  gravity?: [number, number, number];
  fov?: number;
  transparent?: boolean;
  frontImage?: string | null;
  backImage?: string | null;
  imageFit?: 'cover' | 'contain';
  lanyardImage?: string | null;
  lanyardWidth?: number;
  fallbackCard?: ReactNode;
}

export default function Lanyard({
  position = [0, 0, 20],
  gravity = [0, -40, 0],
  fov = 20,
  transparent = true,
  frontImage = null,
  backImage = null,
  imageFit = 'cover',
  lanyardImage = null,
  lanyardWidth = 1,
  fallbackCard = null,
}: LanyardProps) {
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsMobile(window.innerWidth < 768);
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fallbackView = fallbackCard || (
    <div className="flex flex-col items-center justify-center p-4 text-center">
      <div className="w-px h-8 bg-gradient-to-b from-slate-600 to-purple-500/40" />
      <div className="w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-300 shadow-sm -mt-0.5 mb-1" />
      {frontImage && (
        <img src={frontImage} alt="ID Card" className="w-36 h-48 object-cover rounded-lg border border-purple-500/30 shadow-lg" />
      )}
    </div>
  );

  if (!mounted) {
    return <div className="lanyard-wrapper">{fallbackView}</div>;
  }

  return (
    <div className="lanyard-wrapper">
      <CanvasErrorBoundary fallback={fallbackView}>
        <Canvas
          camera={{ position, fov }}
          dpr={[1, isMobile ? 1.5 : 2]}
          gl={{ alpha: transparent }}
          onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1)}
        >
          <ambientLight intensity={1.8} />
          <directionalLight position={[0, 10, 10]} intensity={2.5} />
          <directionalLight position={[-10, -10, -10]} intensity={1.2} color="#8b5cf6" />
          <pointLight position={[10, 5, 5]} intensity={2.0} color="#38bdf8" />
          <Suspense fallback={null}>
            <Physics gravity={gravity} timeStep={isMobile ? 1 / 30 : 1 / 60}>
              <Band
                isMobile={isMobile}
                frontImage={frontImage}
                backImage={backImage}
                imageFit={imageFit}
                lanyardImage={lanyardImage}
                lanyardWidth={lanyardWidth}
              />
            </Physics>
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}

interface BandProps {
  maxSpeed?: number;
  minSpeed?: number;
  isMobile?: boolean;
  frontImage?: string | null;
  backImage?: string | null;
  imageFit?: 'cover' | 'contain';
  lanyardImage?: string | null;
  lanyardWidth?: number;
}

function Band({
  maxSpeed = 50,
  minSpeed = 0,
  isMobile = false,
  frontImage = null,
  backImage = null,
  imageFit = 'cover',
  lanyardImage = null,
  lanyardWidth = 1,
}: BandProps) {
  const band = useRef<any>();
  const fixed = useRef<any>();
  const j1 = useRef<any>();
  const j2 = useRef<any>();
  const j3 = useRef<any>();
  const card = useRef<any>();

  const ang = useMemo(() => new THREE.Vector3(), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);

  const j1Lerped = useMemo(() => new THREE.Vector3(), []);
  const j2Lerped = useMemo(() => new THREE.Vector3(), []);
  const j1Inited = useRef(false);
  const j2Inited = useRef(false);

  const segmentProps = {
    type: 'dynamic',
    canSleep: false,
    colliders: false,
    angularDamping: 4,
    linearDamping: 4,
  } as const;

  const { nodes, materials } = useGLTF('/card.glb') as any;
  const texture = useTexture(lanyardImage || '/lanyard.png') as THREE.Texture;
  const frontTex = useTexture(frontImage || BLANK_PIXEL) as THREE.Texture;
  const backTex = useTexture(backImage || BLANK_PIXEL) as THREE.Texture;

  const cardMap = useMemo(() => {
    const baseMap = materials?.base?.map;
    if (!baseMap) return null;
    if (!frontImage && !backImage) return baseMap;

    const baseImg = baseMap.image;
    if (!baseImg) return baseMap;

    const W = baseImg.width || 1024;
    const H = baseImg.height || 1024;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return baseMap;

    ctx.drawImage(baseImg, 0, 0, W, H);

    const drawFitted = (img: HTMLImageElement, rect: typeof FRONT_UV_RECT) => {
      const rx = rect.x * W;
      const ry = rect.y * H;
      const rw = rect.w * W;
      const rh = rect.h * H;
      const pick = imageFit === 'contain' ? Math.min : Math.max;
      const scale = pick(rw / img.width, rh / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = rx + (rw - dw) / 2;
      const dy = ry + (rh - dh) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    };

    if (frontImage && frontTex?.image) drawFitted(frontTex.image as HTMLImageElement, FRONT_UV_RECT);
    if (backImage && backTex?.image) drawFitted(backTex.image as HTMLImageElement, BACK_UV_RECT);

    const composite = new THREE.CanvasTexture(canvas);
    composite.colorSpace = THREE.SRGBColorSpace;
    composite.flipY = baseMap.flipY;
    composite.anisotropy = 16;
    composite.needsUpdate = true;
    return composite;
  }, [frontImage, backImage, imageFit, frontTex, backTex, materials?.base?.map]);

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()])
  );
  const [dragged, drag] = useState<THREE.Vector3 | false>(false);
  const [hovered, hover] = useState(false);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, 1.45, 0],
  ]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => void (document.body.style.cursor = 'auto');
    }
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    if (
      typeof fixed.current?.translation !== 'function' ||
      typeof j1.current?.translation !== 'function' ||
      typeof j2.current?.translation !== 'function' ||
      typeof j3.current?.translation !== 'function' ||
      typeof card.current?.translation !== 'function' ||
      typeof card.current?.angvel !== 'function' ||
      typeof card.current?.rotation !== 'function' ||
      typeof card.current?.setAngvel !== 'function' ||
      typeof band.current?.geometry?.setPoints !== 'function'
    ) {
      return;
    }

    if (dragged) {
      raycaster.setFromCamera(state.pointer, state.camera);
      const target = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, target);
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current?.setNextKinematicTranslation({
        x: target.x - dragged.x,
        y: target.y - dragged.y,
        z: target.z - dragged.z,
      });
    }

    const pFixed = fixed.current.translation();
    const pJ1 = j1.current.translation();
    const pJ2 = j2.current.translation();
    const pJ3 = j3.current.translation();

    if (!j1Inited.current) {
      j1Lerped.copy(pJ1);
      j1Inited.current = true;
    }
    if (!j2Inited.current) {
      j2Lerped.copy(pJ2);
      j2Inited.current = true;
    }

    const dist1 = Math.max(0.1, Math.min(1, j1Lerped.distanceTo(pJ1)));
    j1Lerped.lerp(pJ1, delta * (minSpeed + dist1 * (maxSpeed - minSpeed)));

    const dist2 = Math.max(0.1, Math.min(1, j2Lerped.distanceTo(pJ2)));
    j2Lerped.lerp(pJ2, delta * (minSpeed + dist2 * (maxSpeed - minSpeed)));

    curve.points[0].copy(pJ3);
    curve.points[1].copy(j2Lerped);
    curve.points[2].copy(j1Lerped);
    curve.points[3].copy(pFixed);
    band.current.geometry.setPoints(curve.getPoints(isMobile ? 16 : 32));

    ang.copy(card.current.angvel());
    const q = card.current.rotation();
    const euler = new THREE.Euler().setFromQuaternion(new THREE.Quaternion(q.x, q.y, q.z, q.w));
    card.current.setAngvel({ x: ang.x, y: ang.y - euler.y * 0.25, z: ang.z });
  });

  curve.curveType = 'chordal';
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

  return (
    <>
      <group position={[0, 4, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[2, 0, 0]} ref={card} {...segmentProps} type={dragged ? 'kinematicPosition' : 'dynamic'}>
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e: any) => {
              e.stopPropagation();
              try {
                e.target.releasePointerCapture(e.pointerId);
              } catch (_) {}
              drag(false);
            }}
            onPointerDown={(e: any) => {
              e.stopPropagation();
              if (!card.current) return;
              try {
                e.target.setPointerCapture(e.pointerId);
              } catch (_) {}
              raycaster.setFromCamera(e.pointer, e.camera);
              const target = new THREE.Vector3();
              raycaster.ray.intersectPlane(plane, target);
              const cardPos = card.current.translation();
              drag(new THREE.Vector3(target.x - cardPos.x, target.y - cardPos.y, target.z - cardPos.z));
            }}
          >
            <mesh geometry={nodes?.card?.geometry}>
              <meshPhysicalMaterial
                map={cardMap}
                map-anisotropy={16}
                clearcoat={isMobile ? 0 : 1}
                clearcoatRoughness={0.15}
                roughness={0.9}
                metalness={0.8}
              />
            </mesh>
            <mesh geometry={nodes?.clip?.geometry} material={materials?.metal} material-roughness={0.3} />
            <mesh geometry={nodes?.clamp?.geometry} material={materials?.metal} />
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={isMobile ? [1000, 2000] : [1000, 1000]}
          useMap
          map={texture}
          repeat={[-4, 1]}
          lineWidth={lanyardWidth}
        />
      </mesh>
    </>
  );
}
