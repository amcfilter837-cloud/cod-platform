import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import {
  ArrowLeftRight,
  ArrowRight,
  Box,
  Check,
  Eye,
  Heart,
  Lock,
  Minus,
  Package,
  Plus,
  Rotate3D,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  createBallisticNylonTextures,
  createMonoDeepMaterial,
  createMonoMetalMaterial,
  createMonoShellMaterial,
  formatMonoPrice,
  MONO_CAMERA_PRESETS,
  MONO_CAPACITIES,
  MONO_CATEGORIES,
  MONO_COLORWAYS,
  MONO_MODELS,
  MONO_PART_MATERIALS,
  MONO_SCENE_COLORS,
  type MonoCapacitySpec,
  type MonoCategoryId,
  type MonoColorwayId,
  type MonoColorwaySpec,
  type MonoModeId,
  type MonoModelId,
  type MonoModelSpec,
} from "@/theme/scripts/mono-3d-data";

export interface MonoModelCopy {
  tagline: string;
  material: string;
  laptopFit: string;
  waterResistance: string;
}

export interface Mono3DLabels {
  brandWordmark: string;
  navFilter: string;
  navCompare: string;
  navSaved: string;
  navBag: string;
  finishLabel: string;
  capacityLabel: string;
  addToBag: string;
  added: string;
  toggleFavoriteAria: string;
  openBagAria: string;
  specsTitle: string;
  specDimensions: string;
  specWeight: string;
  specMaterial: string;
  specLaptopFit: string;
  specWeather: string;
  specPrice: string;
  specCategory: string;
  specColumn: string;
  exploreTitle: string;
  modes: Record<MonoModeId, string>;
  colors: Record<MonoColorwayId, string>;
  categories: Record<MonoCategoryId, string>;
  models: Record<MonoModelId, MonoModelCopy>;
  catalogTitle: string;
  compareTitle: string;
  savedEmpty: string;
  bagEmpty: string;
  subtotal: string;
  checkout: string;
  checkoutSub: string;
  fullNamePlaceholder: string;
  emailPlaceholder: string;
  addressPlaceholder: string;
  totalDue: string;
  placeOrder: string;
  orderConfirmedTitle: string;
  orderConfirmedBody: string;
  returnToStudio: string;
  webglUnavailable: string;
  closeAria: string;
  removeAria: string;
}

interface BagEntry {
  key: string;
  model: MonoModelSpec;
  colorway: MonoColorwaySpec;
  capacity: MonoCapacitySpec;
  unitPriceUsd: number;
  qty: number;
}

const MODE_ORDER: ReadonlyArray<{
  id: MonoModeId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "exterior", icon: Eye },
  { id: "360", icon: Rotate3D },
  { id: "interior", icon: Box },
  { id: "capacity", icon: Package },
  { id: "materials", icon: Sparkles },
  { id: "onbody", icon: User },
];

const MODEL_ACTIVE_CLASS = "border-b border-neutral-900 font-semibold text-neutral-900";
const MODEL_IDLE_CLASS = "text-neutral-900/40 hover:text-neutral-900";
const MODE_ACTIVE_CLASS = "font-semibold text-neutral-900 translate-x-1";
const MODE_IDLE_CLASS = "text-neutral-900/40 hover:text-neutral-900";
const MOBILE_MODE_ACTIVE_CLASS = "border-b border-neutral-900 font-semibold text-neutral-900";
const MOBILE_MODE_IDLE_CLASS = "text-neutral-900/40";
const SWATCH_ACTIVE_CLASS = "ring-1 ring-neutral-900 ring-offset-2 ring-offset-transparent";
const SWATCH_IDLE_CLASS = "opacity-75 hover:opacity-100";
const CUR_ACTIVE_CLASS = "bg-neutral-900 text-white";
const CUR_IDLE_CLASS = "text-neutral-900/50";
const CAT_ACTIVE_CLASS = "border-b border-neutral-900 font-semibold";
const CAT_IDLE_CLASS = "text-neutral-900/40 hover:text-neutral-900";
const ICON_FILL_CLASS = "w-3.5 h-3.5 fill-current";
const ICON_OUTLINE_CLASS = "w-3.5 h-3.5";
const HEART_BTN_FILL_CLASS = "w-4 h-4 fill-current";
const HEART_BTN_OUTLINE_CLASS = "w-4 h-4";

class CanvasErrorBoundary extends Component<
  { fallbackText: string; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallbackText: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center text-neutral-500 text-xs tracking-widest uppercase px-4 text-center">
          {this.props.fallbackText}
        </div>
      );
    }
    return this.props.children;
  }
}

function CameraRig({
  mode,
  controlsRef,
  reducedMotion,
}: {
  mode: MonoModeId;
  controlsRef: React.RefObject<{ target: THREE.Vector3; update: () => void } | null>;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...MONO_CAMERA_PRESETS.exterior.pos));
  const desiredTarget = useRef(new THREE.Vector3(...MONO_CAMERA_PRESETS.exterior.target));
  const transitioning = useRef(false);

  useEffect(() => {
    const preset = MONO_CAMERA_PRESETS[mode] || MONO_CAMERA_PRESETS.exterior;
    desiredPos.current.set(...preset.pos);
    desiredTarget.current.set(...preset.target);
    transitioning.current = true;
  }, [mode]);

  useFrame((_, delta) => {
    if (!transitioning.current || !controlsRef.current) return;
    const lerpSpeed = reducedMotion ? 1 : Math.min(1, delta * 3.8);
    camera.position.lerp(desiredPos.current, lerpSpeed);
    controlsRef.current.target.lerp(desiredTarget.current, lerpSpeed);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.015 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.015
    ) {
      transitioning.current = false;
    }
  });

  return null;
}

function MonoBackpackModel({
  model,
  colorway,
  capacity,
  mode,
  reducedMotion,
}: {
  model: MonoModelSpec;
  colorway: MonoColorwaySpec;
  capacity: MonoCapacitySpec;
  mode: MonoModeId;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const frontShellRef = useRef<THREE.Group>(null);
  const targetScaleRef = useRef(new THREE.Vector3(1, 1, 1));

  const textures = useMemo(() => createBallisticNylonTextures(), []);
  useEffect(() => {
    return () => {
      textures.bumpMap.dispose();
      textures.roughnessMap.dispose();
    };
  }, [textures]);

  const shellMat = useMemo(() => createMonoShellMaterial(colorway, textures), [colorway, textures]);
  const deepMat = useMemo(() => createMonoDeepMaterial(colorway, textures), [colorway, textures]);
  const metalMat = useMemo(() => createMonoMetalMaterial(colorway), [colorway]);

  const isOpen = mode === "interior" || mode === "capacity";
  const showEssentials = mode === "capacity";
  const showSilhouette = mode === "onbody";

  const bodyGeo = useMemo(() => {
    const r = model.shape.topRadius;
    const shape = new THREE.Shape();
    shape.moveTo(-0.56, -0.78);
    shape.lineTo(0.56, -0.78);
    shape.quadraticCurveTo(0.64, -0.78, 0.64, -0.64);
    shape.lineTo(0.6, 0.78 - r);
    shape.quadraticCurveTo(0.6, 0.84, 0.6 - r, 0.84);
    shape.lineTo(-0.6 + r, 0.84);
    shape.quadraticCurveTo(-0.6, 0.84, -0.6, 0.78 - r);
    shape.lineTo(-0.64, -0.64);
    shape.quadraticCurveTo(-0.64, -0.78, -0.56, -0.78);

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.055,
      bevelSegments: 6,
    });
  }, [model.shape.topRadius]);

  const strapGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.66, -0.18),
      new THREE.Vector3(0, 0.56, -0.44),
      new THREE.Vector3(0, 0.1, -0.54),
      new THREE.Vector3(0, -0.48, -0.44),
      new THREE.Vector3(0, -0.7, -0.22),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.072, 14, false);
  }, []);

  useFrame((state, delta) => {
    const d = reducedMotion ? 1 : Math.min(1, delta * 5.2);
    const sx = model.shape.width * capacity.scale[0] * (showSilhouette ? 0.78 : 1);
    const sy = model.shape.height * capacity.scale[1] * (showSilhouette ? 0.78 : 1);
    const sz = model.shape.depth * capacity.scale[2] * (showSilhouette ? 0.78 : 1);
    targetScaleRef.current.set(sx, sy, sz);

    if (groupRef.current) {
      groupRef.current.scale.lerp(targetScaleRef.current, d);
      if (mode === "360" && !reducedMotion) {
        groupRef.current.rotation.y += delta * 0.55;
      } else if (mode === "exterior" && !reducedMotion) {
        groupRef.current.position.y = 0.82 + Math.sin(state.clock.elapsedTime * 0.85) * 0.025;
      } else {
        groupRef.current.position.y = THREE.MathUtils.lerp(
          groupRef.current.position.y,
          showSilhouette ? 0.96 : 0.82,
          d,
        );
      }
    }

    if (frontShellRef.current) {
      const targetAngle = isOpen ? Math.PI * 0.42 : 0;
      frontShellRef.current.rotation.x = THREE.MathUtils.lerp(
        frontShellRef.current.rotation.x,
        targetAngle,
        d,
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.82, 0]}>
      {showSilhouette && (
        <group position={[0, -0.05, -0.68]}>
          <mesh position={[0, -0.06, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.46, 1.05, 16, 28]} />
            <meshStandardMaterial {...MONO_PART_MATERIALS.silhouette} />
          </mesh>
          <mesh position={[0, 1.05, 0.04]} castShadow>
            <sphereGeometry args={[0.27, 28, 28]} />
            <meshStandardMaterial {...MONO_PART_MATERIALS.silhouette} />
          </mesh>
        </group>
      )}

      <mesh geometry={bodyGeo} position={[0, 0, -0.14]} castShadow receiveShadow>
        <meshStandardMaterial {...deepMat} />
      </mesh>

      <group position={[0, 0, 0.14]}>
        <mesh position={[0, 0.02, -0.04]}>
          <boxGeometry args={[1.08, 1.48, 0.04]} />
          <meshStandardMaterial {...MONO_PART_MATERIALS.interiorWall} />
        </mesh>
        <mesh position={[0, -0.08, 0.02]}>
          <boxGeometry args={[0.98, 1.12, 0.06]} />
          <meshStandardMaterial {...MONO_PART_MATERIALS.laptopSleeve} />
        </mesh>
        <mesh position={[0, 0.44, 0.055]}>
          <boxGeometry args={[0.98, 0.05, 0.015]} />
          <meshStandardMaterial {...metalMat} />
        </mesh>
        <mesh position={[-0.26, -0.4, 0.08]}>
          <boxGeometry args={[0.42, 0.42, 0.04]} />
          <meshStandardMaterial {...MONO_PART_MATERIALS.meshPocket} />
        </mesh>
        <mesh position={[0.26, -0.4, 0.08]}>
          <boxGeometry args={[0.42, 0.42, 0.04]} />
          <meshStandardMaterial {...MONO_PART_MATERIALS.meshPocket} />
        </mesh>

        {showEssentials && (
          <group position={[0, 0, 0.12]}>
            <mesh position={[0, 0.12, -0.06]} castShadow>
              <boxGeometry args={[0.84, 1.08, 0.045]} />
              <meshStandardMaterial {...MONO_PART_MATERIALS.laptop} />
            </mesh>
            <mesh position={[-0.22, -0.42, 0.08]} castShadow>
              <boxGeometry args={[0.46, 0.36, 0.16]} />
              <meshStandardMaterial {...MONO_PART_MATERIALS.cameraCube} />
            </mesh>
            <mesh position={[0.34, -0.34, 0.08]} castShadow>
              <cylinderGeometry args={[0.11, 0.11, 0.52, 24]} />
              <meshStandardMaterial {...MONO_PART_MATERIALS.waterBottle} />
            </mesh>
            <mesh position={[0.26, 0.16, 0.05]} rotation={[0, 0, -0.05]} castShadow>
              <boxGeometry args={[0.34, 0.48, 0.06]} />
              <meshStandardMaterial {...MONO_PART_MATERIALS.notebook} />
            </mesh>
          </group>
        )}
      </group>

      <group ref={frontShellRef} position={[0, -0.78, 0.2]}>
        <group position={[0, 0.78, -0.14]}>
          <mesh geometry={bodyGeo} scale={[0.98, 0.99, 0.62]} castShadow receiveShadow>
            <meshStandardMaterial {...shellMat} />
          </mesh>
          <mesh position={[0, 0.12, 0.265]}>
            <boxGeometry args={[0.042, 1.24, 0.018]} />
            <meshStandardMaterial {...MONO_PART_MATERIALS.zipperMatte} />
          </mesh>
          <mesh position={[0, 0.48, 0.285]} castShadow>
            <boxGeometry args={[0.062, 0.11, 0.022]} />
            <meshStandardMaterial {...metalMat} />
          </mesh>
          {[-0.64, 0.64].map((x, idx) => (
            <group key={idx} position={[x, 0.02, 0.08]}>
              <mesh>
                <boxGeometry args={[0.03, 0.42, 0.05]} />
                <meshStandardMaterial color={colorway.deep} roughness={0.8} />
              </mesh>
              <mesh position={[0, -0.14, 0.01]} castShadow>
                <boxGeometry args={[0.042, 0.085, 0.065]} />
                <meshStandardMaterial {...metalMat} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      <mesh position={[0, 0.92, -0.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.048, 0.46, 12, 20]} />
        <meshStandardMaterial {...deepMat} />
      </mesh>

      <group position={[0, 0.02, -0.22]}>
        {[-0.32, 0, 0.32].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]} receiveShadow>
            <boxGeometry args={[0.92, 0.22, 0.055]} />
            <meshStandardMaterial {...MONO_PART_MATERIALS.ribbedBack} />
          </mesh>
        ))}
      </group>

      <mesh geometry={strapGeo} position={[-0.3, 0, 0]} scale={[1.25, 1, 1]} castShadow>
        <meshStandardMaterial {...deepMat} />
      </mesh>
      <mesh geometry={strapGeo} position={[0.3, 0, 0]} scale={[1.25, 1, 1]} castShadow>
        <meshStandardMaterial {...deepMat} />
      </mesh>

      <mesh position={[0, 0.14, -0.53]} castShadow>
        <boxGeometry args={[0.62, 0.04, 0.022]} />
        <meshStandardMaterial {...MONO_PART_MATERIALS.sternumStrap} />
      </mesh>
      <mesh position={[0, 0.14, -0.542]} castShadow>
        <boxGeometry args={[0.095, 0.058, 0.028]} />
        <meshStandardMaterial {...metalMat} />
      </mesh>
    </group>
  );
}

export interface Mono3DShowcaseProps {
  isRTL: boolean;
  dzdSymbol: string;
  labels: Mono3DLabels;
}

export default function Mono3DShowcase({ isRTL, dzdSymbol, labels }: Mono3DShowcaseProps) {
  const [selectedModel, setSelectedModel] = useState<MonoModelSpec>(MONO_MODELS[0]);
  const [colorway, setColorway] = useState<MonoColorwaySpec>(MONO_COLORWAYS[0]);
  const [capacity, setCapacity] = useState<MonoCapacitySpec>(MONO_CAPACITIES[1]);
  const [mode, setMode] = useState<MonoModeId>("exterior");
  const [currency, setCurrency] = useState<"USD" | "DZD">("USD");

  const [favorites, setFavorites] = useState<MonoModelId[]>([]);
  const [bagItems, setBagItems] = useState<BagEntry[]>([]);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [filterOpen, setFilterOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<MonoCategoryId>("All");
  const [compareOpen, setCompareOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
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

  const currentPriceUsd = selectedModel.basePriceUsd + capacity.priceDelta;
  const currentWeight = selectedModel.baseWeight + capacity.weightDelta;
  const isFavorited = favorites.includes(selectedModel.id);

  const toggleFavorite = (id: MonoModelId) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const addToBag = () => {
    const key = selectedModel.id + "-" + colorway.id + "-" + capacity.id;
    setBagItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          model: selectedModel,
          colorway,
          capacity,
          unitPriceUsd: currentPriceUsd,
          qty: 1,
        },
      ];
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
    setBagOpen(true);
  };

  const updateBagQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const totalBagCount = bagItems.reduce((sum, i) => sum + i.qty, 0);
  const bagSubtotalUsd = bagItems.reduce((sum, i) => sum + i.unitPriceUsd * i.qty, 0);

  const filteredModels =
    categoryFilter === "All"
      ? MONO_MODELS
      : MONO_MODELS.filter((m) => m.category === categoryFilter);

  const modelCopy = labels.models[selectedModel.id];

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className="relative w-full min-h-[100svh] lg:h-[100svh] overflow-x-clip lg:overflow-hidden select-none text-neutral-900 transition-colors duration-700 ease-out flex flex-col"
      style={{ backgroundColor: colorway.bg }}
    >
      <div className="relative lg:absolute lg:inset-0 z-0 h-[380px] sm:h-[480px] lg:h-full w-full order-2 lg:order-none">
        <CanvasErrorBoundary fallbackText={labels.webglUnavailable}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: MONO_CAMERA_PRESETS.exterior.pos, fov: 34 }}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.06,
            }}
          >
            <ambientLight intensity={0.68} />
            <directionalLight
              position={[4, 6, 5]}
              intensity={1.45}
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-bias={-0.0002}
            />
            <directionalLight position={[-4, 3, -3]} intensity={0.55} />

            <Environment resolution={256} frames={1}>
              <Lightformer intensity={1.7} position={[0, 6, 4]} scale={[8, 4, 1]} color={MONO_SCENE_COLORS.keyLight} />
              <Lightformer intensity={1.2} position={[-6, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} color={MONO_SCENE_COLORS.warmFill} />
              <Lightformer intensity={1.1} position={[6, 2, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 4, 1]} color={MONO_SCENE_COLORS.coolFill} />
            </Environment>

            <Suspense fallback={null}>
              <MonoBackpackModel
                model={selectedModel}
                colorway={colorway}
                capacity={capacity}
                mode={mode}
                reducedMotion={reducedMotion}
              />
              <ContactShadows position={[0, -0.02, 0]} opacity={0.28} scale={6.5} blur={2.5} far={3.6} />
            </Suspense>

            <OrbitControls
              ref={(ctrl) => {
                controlsRef.current = ctrl as unknown as { target: THREE.Vector3; update: () => void } | null;
              }}
              enablePan={false}
              enableDamping
              dampingFactor={0.055}
              minDistance={1.3}
              maxDistance={6.8}
              maxPolarAngle={Math.PI / 1.88}
            />
            <CameraRig mode={mode} controlsRef={controlsRef} reducedMotion={reducedMotion} />
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      <header className="relative z-20 w-full px-5 sm:px-10 py-4 sm:py-6 flex items-center justify-between pointer-events-none order-1 lg:order-none">
        <span className="pointer-events-auto text-2xl sm:text-3xl font-bold tracking-tight">
          {labels.brandWordmark}
        </span>

        <div className="pointer-events-auto flex items-center gap-3 sm:gap-7 text-[11px] uppercase tracking-[0.18em] font-medium">
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="min-h-[44px] min-w-[44px] sm:min-w-0 inline-flex items-center justify-center gap-1.5 hover:opacity-50 transition-opacity"
          >
            <SlidersHorizontal className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">{labels.navFilter}</span>
          </button>

          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="min-h-[44px] min-w-[44px] sm:min-w-0 inline-flex items-center justify-center gap-1.5 hover:opacity-50 transition-opacity"
          >
            <ArrowLeftRight className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">{labels.navCompare}</span>
          </button>

          <button
            type="button"
            onClick={() => setFavoritesOpen(true)}
            className="min-h-[44px] min-w-[44px] sm:min-w-0 inline-flex items-center justify-center gap-1.5 hover:opacity-50 transition-opacity"
          >
            <Heart className={favorites.length > 0 ? ICON_FILL_CLASS : ICON_OUTLINE_CLASS} />
            <span className="hidden sm:inline">{labels.navSaved}</span>
            {favorites.length > 0 && <span className="tabular-nums">({favorites.length})</span>}
          </button>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 hover:opacity-50 transition-opacity"
            aria-label={labels.openBagAria}
          >
            <ShoppingBag className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">{labels.navBag}</span>
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-neutral-900 text-white text-[10px] tabular-nums">
              {totalBagCount}
            </span>
          </button>
        </div>
      </header>

      <aside className="relative z-20 lg:fixed lg:start-10 lg:top-1/2 lg:-translate-y-1/2 w-full lg:w-[260px] px-5 sm:px-10 lg:px-0 pb-20 lg:pb-0 pointer-events-none order-3 lg:order-none">
        <div className="pointer-events-auto space-y-5">
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] uppercase tracking-[0.16em]">
            {MONO_MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModel(m)}
                className={
                  "min-h-[44px] pb-0.5 transition-all " +
                  (selectedModel.id === m.id ? MODEL_ACTIVE_CLASS : MODEL_IDLE_CLASS)
                }
              >
                {m.shortName}
              </button>
            ))}
          </div>

          <div>
            <h1 className="text-4xl sm:text-5xl font-medium tracking-tight leading-none">
              {selectedModel.name}
            </h1>
            <p className="text-xs text-neutral-900/60 mt-2">{modelCopy.tagline}</p>
            <div className="flex items-center justify-between gap-3 mt-3">
              <p className="text-xl font-medium tracking-tight tabular-nums" dir="ltr">
                {formatMonoPrice(currentPriceUsd, currency, dzdSymbol)}
              </p>
              <div className="inline-flex items-center border-b border-neutral-900/20">
                {(["USD", "DZD"] as const).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={
                      "min-h-[44px] px-2.5 text-[10px] font-medium uppercase tracking-widest transition-colors " +
                      (currency === cur ? CUR_ACTIVE_CLASS : CUR_IDLE_CLASS)
                    }
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[10px] uppercase tracking-[0.2em] text-neutral-900/50">
              <span>{labels.finishLabel}</span>
              <span className="text-neutral-900 font-medium">{labels.colors[colorway.id]}</span>
            </div>
            <div className="flex items-center gap-2">
              {MONO_COLORWAYS.map((c) => {
                const active = colorway.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorway(c)}
                    title={labels.colors[c.id]}
                    aria-label={labels.colors[c.id]}
                    className="w-11 h-11 inline-flex items-center justify-center rounded-full"
                  >
                    <span
                      className={
                        "w-6 h-6 rounded-full transition-all block " +
                        (active ? SWATCH_ACTIVE_CLASS : SWATCH_IDLE_CLASS)
                      }
                      style={{ backgroundColor: c.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-900/50 block">
              {labels.capacityLabel}
            </span>
            <div className="flex items-center gap-5 text-xs">
              {MONO_CAPACITIES.map((cap: MonoCapacitySpec) => (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setCapacity(cap)}
                  className={
                    "min-h-[44px] pb-0.5 transition-all tabular-nums " +
                    (capacity.id === cap.id ? MODEL_ACTIVE_CLASS : MODEL_IDLE_CLASS)
                  }
                >
                  {cap.id}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={addToBag}
              className="flex-1 min-h-[44px] bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] uppercase tracking-[0.22em] font-medium transition-colors inline-flex items-center justify-center gap-2"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{labels.added}</span>
                </>
              ) : (
                <span>{labels.addToBag}</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(selectedModel.id)}
              aria-label={labels.toggleFavoriteAria}
              className="w-11 h-11 inline-flex items-center justify-center border border-neutral-900/20 hover:border-neutral-900 transition-colors shrink-0"
            >
              <Heart className={isFavorited ? HEART_BTN_FILL_CLASS : HEART_BTN_OUTLINE_CLASS} />
            </button>
          </div>
        </div>
      </aside>

      <aside className="hidden lg:flex fixed end-10 top-1/2 -translate-y-1/2 z-20 w-[236px] flex-col gap-8">
        <dl className="space-y-3 text-[11px]">
          <div className="text-[10px] uppercase tracking-[0.22em] text-neutral-900/45 pb-1 border-b border-neutral-900/15">
            {labels.specsTitle}
          </div>
          {[
            { label: labels.specDimensions, value: selectedModel.dimensions, ltr: true },
            { label: labels.specWeight, value: currentWeight + " g", ltr: true },
            { label: labels.specMaterial, value: modelCopy.material, ltr: false },
            { label: labels.specLaptopFit, value: modelCopy.laptopFit, ltr: false },
            { label: labels.specWeather, value: modelCopy.waterResistance, ltr: false },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-3 border-b border-neutral-900/10 pb-2"
            >
              <dt className="text-neutral-900/45">{row.label}</dt>
              <dd className="text-end font-medium text-neutral-900" dir={row.ltr ? "ltr" : undefined}>
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="space-y-2">
          <div className="text-[10px] uppercase tracking-[0.22em] text-neutral-900/45">
            {labels.exploreTitle}
          </div>
          <div className="flex flex-col items-start gap-1">
            {MODE_ORDER.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={
                    "min-h-[36px] flex items-center gap-2.5 text-xs tracking-wide transition-all " +
                    (active ? MODE_ACTIVE_CLASS : MODE_IDLE_CLASS)
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{labels.modes[m.id]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <nav className="lg:hidden sticky bottom-2 z-20 mx-auto max-w-[96vw] flex items-center gap-4 overflow-x-auto px-3 py-1 bg-white/75 backdrop-blur-md rounded-full">
        {MODE_ORDER.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={
                "min-h-[44px] text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-all " +
                (active ? MOBILE_MODE_ACTIVE_CLASS : MOBILE_MODE_IDLE_CLASS)
              }
            >
              {labels.modes[m.id]}
            </button>
          );
        })}
      </nav>

      {filterOpen && (
        <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-md p-6 sm:p-14 flex flex-col overflow-auto">
          <div className="flex items-center justify-between border-b border-neutral-900/15 pb-5">
            <h2 className="text-3xl tracking-tight">{labels.catalogTitle}</h2>
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              aria-label={labels.closeAria}
              className="w-11 h-11 inline-flex items-center justify-center hover:opacity-50"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="flex flex-wrap gap-5 py-5 text-xs uppercase tracking-[0.18em]">
            {MONO_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={
                  "min-h-[44px] pb-1 " + (categoryFilter === cat ? CAT_ACTIVE_CLASS : CAT_IDLE_CLASS)
                }
              >
                {labels.categories[cat]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-6">
            {filteredModels.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelectedModel(m);
                  setFilterOpen(false);
                }}
                className="text-start border-t border-neutral-900/15 pt-4 hover:border-neutral-900 transition-colors"
              >
                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-900/45">
                  {labels.categories[m.category]}
                </p>
                <h3 className="text-2xl mt-1">{m.name}</h3>
                <p className="text-xs text-neutral-900/60 mt-1">{labels.models[m.id].tagline}</p>
                <p className="text-sm font-medium mt-4 tabular-nums" dir="ltr">
                  {formatMonoPrice(m.basePriceUsd, currency, dzdSymbol)}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {compareOpen && (
        <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-md p-6 sm:p-14 overflow-auto">
          <div className="flex items-center justify-between border-b border-neutral-900/15 pb-5 mb-8">
            <h2 className="text-3xl tracking-tight">{labels.compareTitle}</h2>
            <button
              type="button"
              onClick={() => setCompareOpen(false)}
              aria-label={labels.closeAria}
              className="w-11 h-11 inline-flex items-center justify-center hover:opacity-50"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-900">
                  <th className="py-3 pe-6 uppercase tracking-[0.18em] text-neutral-900/45 font-normal">
                    {labels.specColumn}
                  </th>
                  {MONO_MODELS.map((m) => (
                    <th key={m.id} className="py-3 px-4 text-lg font-medium whitespace-nowrap">
                      {m.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    label: labels.specPrice,
                    fn: (m: MonoModelSpec) => formatMonoPrice(m.basePriceUsd, currency, dzdSymbol),
                    ltr: true,
                  },
                  {
                    label: labels.specCategory,
                    fn: (m: MonoModelSpec) => labels.categories[m.category],
                    ltr: false,
                  },
                  { label: labels.specDimensions, fn: (m: MonoModelSpec) => m.dimensions, ltr: true },
                  { label: labels.specWeight, fn: (m: MonoModelSpec) => m.baseWeight + " g", ltr: true },
                  { label: labels.specMaterial, fn: (m: MonoModelSpec) => labels.models[m.id].material, ltr: false },
                  { label: labels.specLaptopFit, fn: (m: MonoModelSpec) => labels.models[m.id].laptopFit, ltr: false },
                  { label: labels.specWeather, fn: (m: MonoModelSpec) => labels.models[m.id].waterResistance, ltr: false },
                ].map((row) => (
                  <tr key={row.label} className="border-b border-neutral-900/10">
                    <td className="py-4 pe-6 text-neutral-900/50 whitespace-nowrap">{row.label}</td>
                    {MONO_MODELS.map((m) => (
                      <td key={m.id} className="py-4 px-4 font-medium tabular-nums" dir={row.ltr ? "ltr" : undefined}>
                        {row.fn(m)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {favoritesOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setFavoritesOpen(false)} className="absolute inset-0 bg-black/25 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm bg-white h-full p-7 flex flex-col">
            <div className="flex items-center justify-between border-b border-neutral-900/15 pb-4">
              <h2 className="text-2xl">
                {labels.navSaved} ({favorites.length})
              </h2>
              <button
                type="button"
                onClick={() => setFavoritesOpen(false)}
                aria-label={labels.closeAria}
                className="w-11 h-11 inline-flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-5 space-y-5">
              {favorites.length === 0 ? (
                <p className="text-xs text-neutral-900/45">{labels.savedEmpty}</p>
              ) : (
                favorites.map((id) => {
                  const m = MONO_MODELS.find((x) => x.id === id);
                  if (!m) return null;
                  return (
                    <div key={id} className="flex items-center justify-between border-b border-neutral-900/10 pb-4">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedModel(m);
                          setFavoritesOpen(false);
                        }}
                        className="text-start min-h-[44px]"
                      >
                        <h3 className="text-lg">{m.name}</h3>
                        <p className="text-xs text-neutral-900/50 tabular-nums" dir="ltr">
                          {formatMonoPrice(m.basePriceUsd, currency, dzdSymbol)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(id)}
                        aria-label={labels.removeAria}
                        className="w-11 h-11 inline-flex items-center justify-center text-neutral-900/40 hover:text-neutral-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setBagOpen(false)} className="absolute inset-0 bg-black/25 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white h-full p-7 flex flex-col">
            <div className="flex items-center justify-between border-b border-neutral-900/15 pb-4">
              <h2 className="text-2xl">
                {labels.navBag} ({totalBagCount})
              </h2>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label={labels.closeAria}
                className="w-11 h-11 inline-flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-5 space-y-5">
              {bagItems.length === 0 ? (
                <p className="text-xs text-neutral-900/45 pt-8">{labels.bagEmpty}</p>
              ) : (
                bagItems.map((item) => (
                  <div key={item.key} className="flex items-center gap-4 border-b border-neutral-900/10 pb-5">
                    <div className="w-14 h-14 shrink-0" style={{ backgroundColor: item.colorway.hex }} />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg leading-tight">{item.model.name}</h3>
                      <p className="text-[11px] text-neutral-900/55">
                        {labels.colors[item.colorway.id]} · {item.capacity.id}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.key, -1)}
                          aria-label="-"
                          className="w-9 h-9 border border-neutral-900/20 inline-flex items-center justify-center hover:border-neutral-900"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs tabular-nums w-5 text-center">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.key, 1)}
                          aria-label="+"
                          className="w-9 h-9 border border-neutral-900/20 inline-flex items-center justify-center hover:border-neutral-900"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-end space-y-2">
                      <p className="text-sm font-medium tabular-nums" dir="ltr">
                        {formatMonoPrice(item.unitPriceUsd * item.qty, currency, dzdSymbol)}
                      </p>
                      <button
                        type="button"
                        onClick={() => updateBagQty(item.key, -item.qty)}
                        aria-label={labels.removeAria}
                        className="w-9 h-9 inline-flex items-center justify-center text-neutral-900/40 hover:text-neutral-900"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {bagItems.length > 0 && (
              <div className="border-t border-neutral-900/15 pt-5 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-900/55">{labels.subtotal}</span>
                  <span className="font-semibold tabular-nums" dir="ltr">
                    {formatMonoPrice(bagSubtotalUsd, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(false);
                    setOrderComplete(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full min-h-[48px] bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] uppercase tracking-[0.22em] font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{labels.checkout}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setCheckoutOpen(false)} className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white p-8">
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              aria-label={labels.closeAria}
              className="absolute top-4 end-4 w-11 h-11 inline-flex items-center justify-center hover:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>

            {orderComplete ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-11 h-11 bg-neutral-900 text-white mx-auto flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <h3 className="text-3xl">{labels.orderConfirmedTitle}</h3>
                <p className="text-xs text-neutral-900/55 max-w-xs mx-auto leading-relaxed">
                  {labels.orderConfirmedBody}
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="px-8 min-h-[44px] bg-neutral-900 text-white text-[11px] uppercase tracking-[0.2em]"
                >
                  {labels.returnToStudio}
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBagItems([]);
                  setOrderComplete(true);
                }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-3xl">{labels.checkout}</h3>
                  <p className="text-[11px] text-neutral-900/50 flex items-center gap-1 mt-1">
                    <Lock className="w-3 h-3" />
                    <span>{labels.checkoutSub}</span>
                  </p>
                </div>
                <input
                  required
                  type="text"
                  placeholder={labels.fullNamePlaceholder}
                  className="w-full h-11 border-b border-neutral-900/25 text-xs outline-none focus:border-neutral-900 bg-transparent"
                />
                <input
                  required
                  type="email"
                  placeholder={labels.emailPlaceholder}
                  className="w-full h-11 border-b border-neutral-900/25 text-xs outline-none focus:border-neutral-900 bg-transparent"
                />
                <input
                  required
                  type="text"
                  placeholder={labels.addressPlaceholder}
                  className="w-full h-11 border-b border-neutral-900/25 text-xs outline-none focus:border-neutral-900 bg-transparent"
                />
                <div className="flex items-center justify-between pt-4 text-sm">
                  <span className="text-neutral-900/55">{labels.totalDue}</span>
                  <span className="font-semibold tabular-nums" dir="ltr">
                    {formatMonoPrice(bagSubtotalUsd, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] uppercase tracking-[0.22em] font-medium mt-2"
                >
                  {labels.placeOrder}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
