import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import {
  BookOpen,
  Box,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Droplets,
  Eye,
  Glasses,
  KeyRound,
  Layers,
  Package,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";
import {
  ARCO_BASE_WEIGHT_G,
  ARCO_CAMERA_PRESETS,
  ARCO_CLASP_CORE_MATERIAL,
  ARCO_COLORWAYS,
  ARCO_DEFAULT_PRICE_DZD,
  ARCO_ESSENTIALS,
  ARCO_GOLD_MATERIAL,
  ARCO_REINFORCEMENT_MATERIAL,
  ARCO_SCENE_COLORS,
  createArcoLeatherMaterial,
  createPebbledLeatherTextures,
  createWovenLiningTexture,
  formatArcoPrice,
  type ArcoColorwayId,
  type ArcoColorwaySpec,
  type ArcoEssentialId,
  type ArcoModeId,
} from "@/theme/showcases/arco-3d-data";

export interface Arco3DLabels {
  colors: Record<ArcoColorwayId, string>;
  modes: Record<ArcoModeId, string>;
  essentials: Record<ArcoEssentialId, string>;
  leatherLabel: string;
  specsTitle: string;
  specDimensions: string;
  specWeight: string;
  specHardware: string;
  specHardwareVal: string;
  resetAria: string;
  zipperLabel: string;
  handleAngleLabel: string;
  explodeLabel: string;
  fillLabel: string;
  partHandles: string;
  partZipper: string;
  partFrontPanel: string;
  partBase: string;
}

const MODE_ORDER: ReadonlyArray<{
  id: ArcoModeId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "exterior", icon: Eye },
  { id: "interior", icon: Box },
  { id: "capacity", icon: Package },
  { id: "materials", icon: Sparkles },
  { id: "construction", icon: Layers },
];

const ESSENTIAL_ICONS: Record<ArcoEssentialId, React.ComponentType<{ className?: string }>> = {
  phone: Smartphone,
  wallet: CreditCard,
  sunglasses: Glasses,
  keys: KeyRound,
  perfume: Droplets,
  notebook: BookOpen,
  tablet: Tablet,
};

const ACTIVE_PILL_CLASS = "bg-neutral-900 text-white border-neutral-900";
const INACTIVE_PILL_CLASS = "bg-white text-neutral-700 border-neutral-200";
const ACTIVE_TAB_CLASS = "bg-neutral-900 text-white";
const INACTIVE_TAB_CLASS = "text-neutral-600 hover:text-neutral-900";
const ACTIVE_CUR_CLASS = "bg-neutral-900 text-white";
const INACTIVE_CUR_CLASS = "text-neutral-500";
const CALLOUT_CLASS =
  "whitespace-nowrap rounded-full border border-neutral-200 bg-white/95 px-2.5 py-1 text-[10px] uppercase tracking-widest text-neutral-800 shadow-sm";

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function CameraRig({
  mode,
  controlsRef,
}: {
  mode: ArcoModeId;
  controlsRef: React.RefObject<{ target: THREE.Vector3; update: () => void } | null>;
}) {
  const { camera } = useThree();
  const targetVec = useRef(new THREE.Vector3(...ARCO_CAMERA_PRESETS.exterior.target));
  const desiredPos = useRef(new THREE.Vector3(...ARCO_CAMERA_PRESETS.exterior.pos));
  const isTransitioning = useRef(false);

  useEffect(() => {
    const preset = ARCO_CAMERA_PRESETS[mode];
    desiredPos.current.set(...preset.pos);
    targetVec.current.set(...preset.target);
    isTransitioning.current = true;
  }, [mode]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    const step = Math.min(1, delta * 3.6);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(targetVec.current, step);
    controlsRef.current.update();
    if (
      camera.position.distanceTo(desiredPos.current) < 0.015 &&
      controlsRef.current.target.distanceTo(targetVec.current) < 0.015
    ) {
      isTransitioning.current = false;
    }
  });

  return null;
}

function ArcoHandbagModel({
  colorway,
  zipperOpen,
  handleAngle,
  explodeAmount,
  mode,
  selectedEssentials,
  labels,
  reducedMotion,
}: {
  colorway: ArcoColorwaySpec;
  zipperOpen: number;
  handleAngle: number;
  explodeAmount: number;
  mode: ArcoModeId;
  selectedEssentials: ArcoEssentialId[];
  labels: Arco3DLabels;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const frontHandleRef = useRef<THREE.Group>(null);
  const backHandleRef = useRef<THREE.Group>(null);
  const zipperPullRef = useRef<THREE.Group>(null);
  const frontPanelRef = useRef<THREE.Group>(null);
  const backPanelRef = useRef<THREE.Group>(null);
  const leftGussetRef = useRef<THREE.Group>(null);
  const rightGussetRef = useRef<THREE.Group>(null);
  const baseRef = useRef<THREE.Group>(null);
  const liningRef = useRef<THREE.Group>(null);
  const reinforcementRef = useRef<THREE.Group>(null);
  const hardwareGroupRef = useRef<THREE.Group>(null);
  const zipperTrackRef = useRef<THREE.Group>(null);

  const leatherTextures = useMemo(() => createPebbledLeatherTextures(7), []);
  const liningTexture = useMemo(() => createWovenLiningTexture(), []);

  useEffect(() => {
    return () => {
      leatherTextures.bumpMap.dispose();
      leatherTextures.roughnessMap.dispose();
      liningTexture.dispose();
    };
  }, [leatherTextures, liningTexture]);

  const leatherMatProps = useMemo(
    () => createArcoLeatherMaterial(colorway, leatherTextures),
    [colorway, leatherTextures],
  );

  const handleGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.48, 0, 0),
      new THREE.Vector3(-0.46, 0.56, 0),
      new THREE.Vector3(-0.24, 0.86, 0),
      new THREE.Vector3(0, 0.92, 0),
      new THREE.Vector3(0.24, 0.86, 0),
      new THREE.Vector3(0.46, 0.56, 0),
      new THREE.Vector3(0.48, 0, 0),
    ]);
    return new THREE.TubeGeometry(curve, 40, 0.052, 16, false);
  }, []);

  const panelGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.08, 0);
    shape.lineTo(1.08, 0);
    shape.quadraticCurveTo(1.16, 0.04, 1.12, 0.16);
    shape.lineTo(0.95, 1.24);
    shape.quadraticCurveTo(0.92, 1.36, 0.78, 1.36);
    shape.lineTo(-0.78, 1.36);
    shape.quadraticCurveTo(-0.92, 1.36, -0.95, 1.24);
    shape.lineTo(-1.12, 0.16);
    shape.quadraticCurveTo(-1.16, 0.04, -1.08, 0);
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.025,
      bevelSegments: 4,
    });
  }, []);

  useFrame((state, delta) => {
    const d = reducedMotion ? 1 : Math.min(1, delta * 6);
    const e = explodeAmount;

    if (rootRef.current) {
      const targetFloat =
        !reducedMotion && mode === "exterior" ? Math.sin(state.clock.elapsedTime * 0.9) * 0.022 : 0;
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetFloat, d);
    }

    const tiltRad = THREE.MathUtils.degToRad(handleAngle);
    if (frontHandleRef.current) {
      frontHandleRef.current.rotation.x = THREE.MathUtils.lerp(frontHandleRef.current.rotation.x, tiltRad, d);
      frontHandleRef.current.position.y = THREE.MathUtils.lerp(frontHandleRef.current.position.y, 1.3 + e * 0.78, d);
      frontHandleRef.current.position.z = THREE.MathUtils.lerp(frontHandleRef.current.position.z, 0.36 + e * 0.42, d);
    }
    if (backHandleRef.current) {
      backHandleRef.current.rotation.x = THREE.MathUtils.lerp(backHandleRef.current.rotation.x, -tiltRad, d);
      backHandleRef.current.position.y = THREE.MathUtils.lerp(backHandleRef.current.position.y, 1.3 + e * 0.78, d);
      backHandleRef.current.position.z = THREE.MathUtils.lerp(backHandleRef.current.position.z, -0.36 - e * 0.42, d);
    }
    if (zipperPullRef.current) {
      zipperPullRef.current.position.x = THREE.MathUtils.lerp(
        zipperPullRef.current.position.x,
        THREE.MathUtils.lerp(-0.76, 0.76, zipperOpen),
        d,
      );
    }
    if (frontPanelRef.current) frontPanelRef.current.position.z = THREE.MathUtils.lerp(frontPanelRef.current.position.z, 0.36 + e * 0.92, d);
    if (backPanelRef.current) backPanelRef.current.position.z = THREE.MathUtils.lerp(backPanelRef.current.position.z, -0.42 - e * 0.92, d);
    if (leftGussetRef.current) leftGussetRef.current.position.x = THREE.MathUtils.lerp(leftGussetRef.current.position.x, -0.96 - e * 0.72, d);
    if (rightGussetRef.current) rightGussetRef.current.position.x = THREE.MathUtils.lerp(rightGussetRef.current.position.x, 0.96 + e * 0.72, d);
    if (baseRef.current) baseRef.current.position.y = THREE.MathUtils.lerp(baseRef.current.position.y, 0.02 - e * 0.45, d);
    if (liningRef.current) liningRef.current.position.y = THREE.MathUtils.lerp(liningRef.current.position.y, 0.1 + e * 0.18, d);
    if (reinforcementRef.current) reinforcementRef.current.position.y = THREE.MathUtils.lerp(reinforcementRef.current.position.y, 0.07 - e * 0.16, d);
    if (zipperTrackRef.current) zipperTrackRef.current.position.y = THREE.MathUtils.lerp(zipperTrackRef.current.position.y, 1.32 + e * 0.48, d);
    if (hardwareGroupRef.current) hardwareGroupRef.current.position.z = THREE.MathUtils.lerp(hardwareGroupRef.current.position.z, 0.45 + e * 1.18, d);
  });

  const gap = 0.015 + zipperOpen * 0.24;

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      <group ref={frontPanelRef} position={[0, 0.04, 0.36]}>
        <mesh geometry={panelGeo} castShadow receiveShadow>
          <meshStandardMaterial {...leatherMatProps} />
        </mesh>
        <mesh position={[0, 1.24, 0.094]}>
          <boxGeometry args={[1.64, 0.012, 0.008]} />
          <meshStandardMaterial color={colorway.stitch} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.14, 0.094]}>
          <boxGeometry args={[1.98, 0.012, 0.008]} />
          <meshStandardMaterial color={colorway.stitch} roughness={0.85} />
        </mesh>
      </group>

      <group ref={backPanelRef} position={[0, 0.04, -0.42]}>
        <mesh geometry={panelGeo} castShadow receiveShadow>
          <meshStandardMaterial {...leatherMatProps} />
        </mesh>
        <mesh position={[0, 0.62, -0.04]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.78, 0.025]} />
          <meshStandardMaterial {...leatherMatProps} color={colorway.deep} />
        </mesh>
      </group>

      <group ref={leftGussetRef} position={[-0.96, 0.68, 0]} rotation={[0, 0, -0.13]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.14, 1.24, 0.72]} />
          <meshStandardMaterial {...leatherMatProps} color={colorway.deep} />
        </mesh>
        <mesh position={[-0.08, 0.56, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.068, 0.016, 12, 24]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
      </group>

      <group ref={rightGussetRef} position={[0.96, 0.68, 0]} rotation={[0, 0, 0.13]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.14, 1.24, 0.72]} />
          <meshStandardMaterial {...leatherMatProps} color={colorway.deep} />
        </mesh>
        <mesh position={[0.08, 0.56, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.068, 0.016, 12, 24]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
      </group>

      <group ref={baseRef} position={[0, 0.02, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.14, 0.08, 0.82]} />
          <meshStandardMaterial {...leatherMatProps} color={colorway.deep} />
        </mesh>
        {(
          [
            [-0.86, -0.055, 0.28],
            [0.86, -0.055, 0.28],
            [-0.86, -0.055, -0.28],
            [0.86, -0.055, -0.28],
          ] as Array<[number, number, number]>
        ).map((pos, i) => (
          <mesh key={i} position={pos} castShadow>
            <cylinderGeometry args={[0.042, 0.054, 0.055, 16]} />
            <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
          </mesh>
        ))}
      </group>

      <group ref={reinforcementRef} position={[0, 0.07, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.92, 0.026, 0.66]} />
          <meshStandardMaterial {...ARCO_REINFORCEMENT_MATERIAL} />
        </mesh>
      </group>

      <group ref={liningRef} position={[0, 0.1, 0]}>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[1.84, 0.02, 0.64]} />
          <meshStandardMaterial color={colorway.lining} map={liningTexture} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.6, -0.32]} receiveShadow>
          <boxGeometry args={[1.76, 1.14, 0.02]} />
          <meshStandardMaterial color={colorway.lining} map={liningTexture} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.82, -0.3]}>
          <boxGeometry args={[0.96, 0.036, 0.015]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
        {selectedEssentials.map((id) => {
          const item = ARCO_ESSENTIALS.find((e) => e.id === id);
          if (!item) return null;
          return (
            <group key={id} position={item.slot} rotation={item.rot}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={item.dims} />
                <meshStandardMaterial color={item.color} roughness={0.35} metalness={0.2} />
              </mesh>
            </group>
          );
        })}
      </group>

      <group ref={zipperTrackRef} position={[0, 1.32, 0]}>
        <mesh position={[0, 0, gap]}>
          <boxGeometry args={[1.64, 0.032, 0.028]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
        <mesh position={[0, 0, -gap]}>
          <boxGeometry args={[1.64, 0.032, 0.028]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
        <group ref={zipperPullRef} position={[-0.76, 0.02, gap * 0.5]}>
          <mesh castShadow>
            <boxGeometry args={[0.09, 0.05, 0.075]} />
            <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
          </mesh>
          <mesh position={[0.04, -0.09, 0.025]} rotation={[0.25, 0, -0.2]} castShadow>
            <boxGeometry args={[0.038, 0.16, 0.016]} />
            <meshStandardMaterial {...leatherMatProps} />
          </mesh>
        </group>
      </group>

      <group ref={hardwareGroupRef} position={[0, 1.06, 0.45]}>
        <mesh castShadow>
          <boxGeometry args={[0.26, 0.19, 0.038]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
        <mesh position={[0, -0.01, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.012, 16]} />
          <meshStandardMaterial {...ARCO_CLASP_CORE_MATERIAL} />
        </mesh>
      </group>

      <group ref={frontHandleRef} position={[0, 1.3, 0.36]}>
        <mesh geometry={handleGeo} castShadow receiveShadow>
          <meshStandardMaterial {...leatherMatProps} />
        </mesh>
        <mesh position={[-0.48, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.068, 0.016, 12, 24]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
        <mesh position={[0.48, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.068, 0.016, 12, 24]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
      </group>

      <group ref={backHandleRef} position={[0, 1.3, -0.36]}>
        <mesh geometry={handleGeo} castShadow receiveShadow>
          <meshStandardMaterial {...leatherMatProps} />
        </mesh>
        <mesh position={[-0.48, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.068, 0.016, 12, 24]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
        <mesh position={[0.48, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.068, 0.016, 12, 24]} />
          <meshStandardMaterial {...ARCO_GOLD_MATERIAL} />
        </mesh>
      </group>

      {mode === "construction" && explodeAmount > 0.35 && (
        <>
          <Html position={[0, 2.28, 0.85]} center>
            <div className={CALLOUT_CLASS}>{labels.partHandles}</div>
          </Html>
          <Html position={[0, 1.84, 0]} center>
            <div className={CALLOUT_CLASS}>{labels.partZipper}</div>
          </Html>
          <Html position={[0, 0.85, 1.38]} center>
            <div className={CALLOUT_CLASS}>{labels.partFrontPanel}</div>
          </Html>
          <Html position={[0, -0.56, 0]} center>
            <div className={CALLOUT_CLASS}>{labels.partBase}</div>
          </Html>
        </>
      )}
    </group>
  );
}

export interface Arco3DShowcaseProps {
  storeName: string;
  productId?: string;
  productName: string;
  productPriceDzd: number;
  productImage?: string;
  productHref: string;
  currencySymbol: string;
  isRTL: boolean;
  addToBagLabel: string;
  orderNowLabel: string;
  deliveryNote: string;
  exchangeLabel: string;
  exchangeHref: string;
  labels: Arco3DLabels;
}

export default function Arco3DShowcase({
  storeName,
  productId,
  productName,
  productPriceDzd,
  productImage,
  productHref,
  currencySymbol,
  isRTL,
  addToBagLabel,
  orderNowLabel,
  deliveryNote,
  exchangeLabel,
  exchangeHref,
  labels,
}: Arco3DShowcaseProps) {
  const [colorway, setColorway] = useState<ArcoColorwaySpec>(ARCO_COLORWAYS[0]);
  const [mode, setMode] = useState<ArcoModeId>("exterior");
  const [currency, setCurrency] = useState<"DZD" | "USD">("DZD");
  const [zipperOpen, setZipperOpen] = useState(0.08);
  const [handleAngle, setHandleAngle] = useState(0);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [selectedEssentials, setSelectedEssentials] = useState<ArcoEssentialId[]>([
    "phone",
    "wallet",
    "sunglasses",
  ]);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const controlsRef = useRef<{ target: THREE.Vector3; update: () => void } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (mode === "exterior") {
      setExplodeAmount(0);
      setZipperOpen(0.08);
      setHandleAngle(0);
    } else if (mode === "interior") {
      setExplodeAmount(0);
      setZipperOpen(1);
      setHandleAngle(58);
    } else if (mode === "capacity") {
      setExplodeAmount(0);
      setZipperOpen(1);
      setHandleAngle(62);
    } else if (mode === "materials") {
      setExplodeAmount(0);
      setZipperOpen(0.2);
      setHandleAngle(14);
    } else if (mode === "construction") {
      setZipperOpen(0.5);
      setHandleAngle(0);
      setExplodeAmount(0.85);
    }
  }, [mode]);

  const effectiveDzd = productPriceDzd > 0 ? productPriceDzd : ARCO_DEFAULT_PRICE_DZD;
  const priceText = formatArcoPrice(productPriceDzd, currency, currencySymbol);

  const capacityStats = useMemo(() => {
    return selectedEssentials.reduce(
      (acc, id) => {
        const item = ARCO_ESSENTIALS.find((e) => e.id === id);
        if (!item) return acc;
        return { weight: acc.weight + item.weight, volume: Math.min(100, acc.volume + item.volume) };
      },
      { weight: ARCO_BASE_WEIGHT_G, volume: 0 },
    );
  }, [selectedEssentials]);

  const handleAddToBag = () => {
    if (productId && typeof document !== "undefined" && document.getElementById("cart-root")) {
      window.dispatchEvent(
        new CustomEvent("wocart:quick-add-cart", {
          detail: {
            productId,
            productName: productName + " — " + labels.colors[colorway.id],
            price: effectiveDzd,
            image: productImage || undefined,
            quantity: 1,
          },
        }),
      );
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1600);
    } else {
      window.location.href = productHref;
    }
  };

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className="relative w-full min-h-[calc(100svh-4rem)] bg-white text-neutral-900 overflow-x-clip flex flex-col"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-6 grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_240px] gap-6 items-center flex-1">
        <aside className="space-y-4 order-2 lg:order-1">
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.24em] text-neutral-400">{storeName}</p>
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight leading-tight">{productName}</h1>
          </div>

          <div className="flex items-center justify-between border-b border-neutral-200 pb-3 gap-2">
            <span className="text-lg font-semibold tabular-nums" dir="ltr">
              {priceText}
            </span>
            <div className="inline-flex items-center rounded-full border border-neutral-200 p-0.5">
              {(["DZD", "USD"] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  disabled
                  onClick={() => setCurrency("DZD")}
                  className={
                    "min-h-[44px] min-w-[44px] px-3 rounded-full text-[11px] font-medium transition-colors " +
                    (currency === cur ? ACTIVE_CUR_CLASS : INACTIVE_CUR_CLASS)
                  }
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-500 uppercase tracking-widest">{labels.leatherLabel}</span>
              <span className="font-medium">{labels.colors[colorway.id]}</span>
            </div>
            <div className="flex items-center gap-3">
              {ARCO_COLORWAYS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColorway(c)}
                  aria-label={labels.colors[c.id]}
                  className={
                    "w-11 h-11 rounded-full p-1 transition-all border " +
                    (colorway.id === c.id ? "border-neutral-900" : "border-transparent")
                  }
                >
                  <span
                    className="block w-full h-full rounded-full border border-black/15"
                    style={{ backgroundColor: c.hex }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="border-y border-neutral-200 py-2">
            <button
              type="button"
              onClick={() => setSpecsOpen((v) => !v)}
              className="w-full min-h-[44px] flex items-center justify-between text-xs uppercase tracking-widest text-neutral-700"
            >
              <span>{labels.specsTitle}</span>
              {specsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {specsOpen && (
              <dl className="mt-2 space-y-1.5 text-xs pb-2">
                <div className="flex justify-between gap-2">
                  <dt className="text-neutral-500">{labels.specDimensions}</dt>
                  <dd dir="ltr">30 × 21 × 13 cm</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-neutral-500">{labels.specWeight}</dt>
                  <dd dir="ltr">740 g</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-neutral-500">{labels.specHardware}</dt>
                  <dd>{labels.specHardwareVal}</dd>
                </div>
              </dl>
            )}
          </div>

          <p className="text-xs text-neutral-500">{deliveryNote}</p>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleAddToBag}
              className="w-full min-h-[44px] rounded-full bg-neutral-900 text-white text-xs font-semibold uppercase tracking-widest inline-flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors"
            >
              {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              <span>{addToBagLabel}</span>
            </button>
            <div className="flex items-center justify-between gap-2 pt-1">
              <a href={productHref} className="min-h-[44px] inline-flex items-center text-xs underline underline-offset-4">
                {orderNowLabel}
              </a>
              <a href={exchangeHref} className="min-h-[44px] inline-flex items-center text-xs text-neutral-500 underline underline-offset-4">
                {exchangeLabel}
              </a>
            </div>
          </div>
        </aside>

        <div className="relative w-full h-[360px] sm:h-[480px] lg:h-[580px] order-1 lg:order-2">
          <CanvasErrorBoundary
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-white">
                {productImage ? (
                  <img src={productImage} alt={productName} className="max-h-full max-w-full object-contain" />
                ) : null}
              </div>
            }
          >
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: ARCO_CAMERA_PRESETS.exterior.pos, fov: 36 }}
              gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
            >
              <color attach="background" args={[ARCO_SCENE_COLORS.background]} />
              <ambientLight intensity={0.65} />
              <directionalLight position={[4.5, 6.5, 4.2]} intensity={1.35} castShadow />
              <directionalLight position={[-4, 3, -3]} intensity={0.45} />
              <Environment resolution={128} frames={1}>
                <Lightformer intensity={1.8} position={[0, 6, 3]} scale={[8, 4, 1]} color={ARCO_SCENE_COLORS.keyLight} />
                <Lightformer intensity={1.1} position={[-6, 3, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} color={ARCO_SCENE_COLORS.warmFill} />
              </Environment>
              <Suspense fallback={null}>
                <ArcoHandbagModel
                  colorway={colorway}
                  zipperOpen={zipperOpen}
                  handleAngle={handleAngle}
                  explodeAmount={explodeAmount}
                  mode={mode}
                  selectedEssentials={selectedEssentials}
                  labels={labels}
                  reducedMotion={reducedMotion}
                />
                <ContactShadows position={[0, -0.02, 0]} opacity={0.28} scale={7} blur={2.4} far={3.5} />
              </Suspense>
              <OrbitControls
                ref={(ctrl) => {
                  controlsRef.current = ctrl as unknown as { target: THREE.Vector3; update: () => void } | null;
                }}
                enablePan={false}
                enableDamping
                dampingFactor={0.06}
                minDistance={1.5}
                maxDistance={7.5}
                maxPolarAngle={Math.PI / 1.92}
              />
              <CameraRig mode={mode} controlsRef={controlsRef} />
            </Canvas>
          </CanvasErrorBoundary>
        </div>

        <aside className="space-y-4 order-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.22em] text-neutral-400">{labels.modes[mode]}</span>
            <button
              type="button"
              onClick={() => {
                setZipperOpen(0.08);
                setHandleAngle(0);
                setExplodeAmount(mode === "construction" ? 0.85 : 0);
              }}
              aria-label={labels.resetAria}
              className="w-11 h-11 inline-flex items-center justify-center rounded-full border border-neutral-200 text-neutral-600"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {(mode === "exterior" || mode === "interior" || mode === "materials") && (
            <label className="block space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-500">{labels.zipperLabel}</span>
                <span className="tabular-nums">{Math.round(zipperOpen * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={zipperOpen}
                onChange={(e) => setZipperOpen(parseFloat(e.target.value))}
                className="w-full accent-neutral-900"
              />
            </label>
          )}

          {(mode === "exterior" || mode === "interior") && (
            <label className="block space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-500">{labels.handleAngleLabel}</span>
                <span className="tabular-nums">{handleAngle}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="70"
                step="1"
                value={handleAngle}
                onChange={(e) => setHandleAngle(parseInt(e.target.value, 10))}
                className="w-full accent-neutral-900"
              />
            </label>
          )}

          {mode === "construction" && (
            <label className="block space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-500">{labels.explodeLabel}</span>
                <span className="tabular-nums">{Math.round(explodeAmount * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={explodeAmount}
                onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                className="w-full accent-neutral-900"
              />
            </label>
          )}

          {mode === "capacity" && (
            <div className="space-y-2.5">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-neutral-500">{labels.fillLabel}</span>
                  <span className="tabular-nums font-medium">{capacityStats.volume}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                  <div className="h-full bg-neutral-900 transition-all" style={{ width: capacityStats.volume + "%" }} />
                </div>
                <p className="text-[11px] text-neutral-500 tabular-nums" dir="ltr">
                  {capacityStats.weight} g
                </p>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                {ARCO_ESSENTIALS.map((item) => {
                  const active = selectedEssentials.includes(item.id);
                  const ItemIcon = ESSENTIAL_ICONS[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setSelectedEssentials((prev) =>
                          prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id],
                        )
                      }
                      className={
                        "min-h-[44px] flex items-center justify-between gap-2 px-3 rounded-full text-[11px] border transition-colors " +
                        (active ? ACTIVE_PILL_CLASS : INACTIVE_PILL_CLASS)
                      }
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <ItemIcon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{labels.essentials[item.id]}</span>
                      </span>
                      <span className="opacity-60 tabular-nums shrink-0" dir="ltr">
                        {item.weight}g
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>

      <nav className="sticky bottom-3 z-20 mx-auto max-w-[96vw] px-2 pb-2">
        <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-neutral-200 bg-white/95 p-1.5 shadow-sm backdrop-blur-md">
          {MODE_ORDER.map((m) => {
            const ModeIcon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={
                  "min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium uppercase tracking-wider whitespace-nowrap transition-colors " +
                  (active ? ACTIVE_TAB_CLASS : INACTIVE_TAB_CLASS)
                }
              >
                <ModeIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{labels.modes[m.id]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </section>
  );
}
