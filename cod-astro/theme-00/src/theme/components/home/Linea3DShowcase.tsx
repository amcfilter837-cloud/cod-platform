import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  createFabricBumpTexture,
  createLineaFabricMaterial,
  createLineaWoodMaterial,
  createWoodTexture,
  formatLineaPrice,
  LINEA_BRASS_MATERIAL,
  LINEA_CAMERA_PRESETS,
  LINEA_CATALOG,
  LINEA_CATEGORIES,
  LINEA_DIMENSIONS_MAP,
  LINEA_MATERIALS,
  LINEA_ROOM_MATERIALS,
  LINEA_SCENE_COLORS,
  LINEA_UPHOLSTERIES,
  LINEA_VIEW_MODES,
  type LineaCategoryId,
  type LineaMaterialId,
  type LineaMaterialSpec,
  type LineaProductId,
  type LineaProductSpec,
  type LineaSizeId,
  type LineaUpholsteryId,
  type LineaUpholsterySpec,
  type LineaViewModeId,
} from "@/theme/showcases/linea-3d-data";

export interface LineaProductCopy {
  name: string;
  tagline: string;
  origin: string;
  leadTime: string;
  care: string;
}

export interface Linea3DLabels {
  brandWordmark: string;
  modeConfigurator: string;
  modeCatalog: string;
  openFavoritesAria: string;
  openCartAria: string;
  materialLabel: string;
  upholsteryLabel: string;
  dimensionsLabel: string;
  specsToggle: string;
  originLabel: string;
  leadTimeLabel: string;
  careLabel: string;
  addToCart: string;
  addedToCart: string;
  toggleFavoriteAria: string;
  zoomInAria: string;
  zoomOutAria: string;
  resetViewAria: string;
  collectionEyebrow: string;
  catalogHeading: string;
  searchPlaceholder: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  emptyFilter: string;
  fromLabel: string;
  configureCta: string;
  openInConfigurator: string;
  savedTitle: string;
  savedEmpty: string;
  cartTitle: string;
  cartEmpty: string;
  deliveryLabel: string;
  deliveryComplimentary: string;
  subtotalLabel: string;
  checkoutCta: string;
  checkoutSub: string;
  fullNamePlaceholder: string;
  emailPlaceholder: string;
  addressPlaceholder: string;
  totalDue: string;
  placeOrder: string;
  orderReservedTitle: string;
  orderReservedBody: string;
  returnToStudio: string;
  webglUnavailable: string;
  closeAria: string;
  removeAria: string;
  views: Record<LineaViewModeId, string>;
  categories: Record<LineaCategoryId, string>;
  sizes: Record<LineaSizeId, string>;
  materials: Record<LineaMaterialId, string>;
  upholsteries: Record<LineaUpholsteryId, string>;
  products: Record<LineaProductId, LineaProductCopy>;
}

interface CartEntry {
  key: string;
  product: LineaProductSpec;
  material: LineaMaterialSpec;
  upholstery: LineaUpholsterySpec | null;
  sizeId: LineaSizeId;
  unitPriceUsd: number;
  qty: number;
}

const TAB_ACTIVE_CLASS = "bg-white text-stone-900 shadow-sm";
const TAB_IDLE_CLASS = "text-stone-600 hover:text-stone-900";
const MAT_ACTIVE_CLASS = "border-stone-900 ring-1 ring-stone-900 ring-offset-2 ring-offset-white";
const MAT_IDLE_CLASS = "border-stone-300 hover:border-amber-700";
const UPH_ACTIVE_CLASS = "border-stone-900 ring-1 ring-stone-900 ring-offset-2 ring-offset-white";
const UPH_IDLE_CLASS = "border-stone-300 hover:scale-105";
const SIZE_ACTIVE_CLASS = "bg-stone-900 text-white border-stone-900";
const SIZE_IDLE_CLASS = "bg-stone-100 text-stone-900 border-stone-300 hover:border-amber-700";
const VIEW_ACTIVE_CLASS = "bg-stone-900 text-white";
const VIEW_IDLE_CLASS = "text-stone-600 hover:text-stone-900";
const CAT_ACTIVE_CLASS = "bg-stone-900 text-white border-stone-900";
const CAT_IDLE_CLASS = "bg-white text-stone-600 border-stone-300 hover:border-amber-700 hover:text-stone-900";
const CUR_ACTIVE_CLASS = "bg-stone-900 text-white";
const CUR_IDLE_CLASS = "text-stone-600";
const HEART_ACTIVE_CLASS = "w-4 h-4 fill-amber-700 text-amber-700";
const HEART_IDLE_CLASS = "w-4 h-4 text-stone-700";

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
        <div className="w-full h-full flex items-center justify-center text-stone-600 text-xs tracking-widest uppercase px-4 text-center">
          {this.props.fallbackText}
        </div>
      );
    }
    return this.props.children;
  }
}

function CameraRig({
  viewMode,
  controlsRef,
  zoomSignal,
  reducedMotion,
}: {
  viewMode: LineaViewModeId;
  controlsRef: React.RefObject<{ target: THREE.Vector3; update: () => void } | null>;
  zoomSignal: { type: "in" | "out" | "reset"; id: number } | null;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...LINEA_CAMERA_PRESETS["360"].pos));
  const desiredTarget = useRef(new THREE.Vector3(...LINEA_CAMERA_PRESETS["360"].target));
  const transitioning = useRef(false);

  useEffect(() => {
    const preset = LINEA_CAMERA_PRESETS[viewMode] || LINEA_CAMERA_PRESETS["360"];
    desiredPos.current.set(...preset.pos);
    desiredTarget.current.set(...preset.target);
    transitioning.current = true;
  }, [viewMode]);

  useEffect(() => {
    if (!zoomSignal || !controlsRef.current) return;
    if (zoomSignal.type === "reset") {
      const preset = LINEA_CAMERA_PRESETS[viewMode] || LINEA_CAMERA_PRESETS["360"];
      desiredPos.current.set(...preset.pos);
      desiredTarget.current.set(...preset.target);
      transitioning.current = true;
      return;
    }
    const dir = camera.position.clone().sub(controlsRef.current.target);
    const factor = zoomSignal.type === "in" ? 0.8 : 1.22;
    const nextDist = THREE.MathUtils.clamp(dir.length() * factor, 1.15, 7.2);
    dir.normalize().multiplyScalar(nextDist);
    desiredPos.current.copy(controlsRef.current.target).add(dir);
    transitioning.current = true;
  }, [zoomSignal, camera, controlsRef, viewMode]);

  useFrame((_, delta) => {
    if (!transitioning.current || !controlsRef.current) return;
    const lerp = reducedMotion ? 1 : Math.min(1, delta * 4.2);
    camera.position.lerp(desiredPos.current, lerp);
    controlsRef.current.target.lerp(desiredTarget.current, lerp);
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

function InteriorRoom() {
  return (
    <group position={[0, -0.005, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial {...LINEA_ROOM_MATERIALS.floor} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0.1]} receiveShadow>
        <planeGeometry args={[5.2, 3.8]} />
        <meshStandardMaterial {...LINEA_ROOM_MATERIALS.rug} />
      </mesh>
      <mesh position={[0, 2.6, -2.5]} receiveShadow>
        <planeGeometry args={[16, 6]} />
        <meshStandardMaterial {...LINEA_ROOM_MATERIALS.backWall} />
      </mesh>
      <mesh position={[-4.5, 2.6, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial {...LINEA_ROOM_MATERIALS.leftWall} />
      </mesh>
      <mesh position={[0, 0.07, -2.47]}>
        <boxGeometry args={[16, 0.14, 0.06]} />
        <meshStandardMaterial {...LINEA_ROOM_MATERIALS.baseboard} />
      </mesh>
      <mesh position={[-2.2, 0.42, -1.6]} castShadow receiveShadow>
        <boxGeometry args={[0.58, 0.84, 0.58]} />
        <meshStandardMaterial {...LINEA_ROOM_MATERIALS.plinth} />
      </mesh>
      <mesh position={[-2.2, 1.02, -1.6]} castShadow>
        <cylinderGeometry args={[0.09, 0.14, 0.36, 24]} />
        <meshStandardMaterial {...LINEA_ROOM_MATERIALS.vessel} />
      </mesh>
    </group>
  );
}

function FurnitureModel({
  product,
  material,
  upholstery,
  dimScale,
  viewMode,
  reducedMotion,
}: {
  product: LineaProductSpec;
  material: LineaMaterialSpec;
  upholstery: LineaUpholsterySpec;
  dimScale: number;
  viewMode: LineaViewModeId;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const woodTex = useMemo(
    () => createWoodTexture(material.hex, material.grain),
    [material.hex, material.grain],
  );
  const fabricBump = useMemo(() => createFabricBumpTexture(), []);

  useEffect(() => () => woodTex.dispose(), [woodTex]);
  useEffect(() => () => fabricBump.dispose(), [fabricBump]);

  const woodMat = createLineaWoodMaterial(material, woodTex);
  const fabricMat = createLineaFabricMaterial(upholstery, fabricBump);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const step = reducedMotion ? 1 : Math.min(1, delta * 6);
    const s = THREE.MathUtils.lerp(groupRef.current.scale.x, dimScale, step);
    groupRef.current.scale.set(s, s, s);

    if (viewMode === "360" && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.18;
    } else if (viewMode === "front" || viewMode === "interior") {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0, step);
    }
  });

  const renderPiece = () => {
    switch (product.id) {
      case "talo-dining":
        return (
          <group>
            <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.08, 1.1]} />
              <meshStandardMaterial {...woodMat} />
            </mesh>
            <mesh position={[-1.25, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.04, 1.1, 16]} />
              <meshStandardMaterial {...woodMat} />
            </mesh>
            <mesh position={[1.25, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.04, 1.1, 16]} />
              <meshStandardMaterial {...woodMat} />
            </mesh>
            {[-0.78, 0.78].map((x, idx) => (
              <mesh key={idx} position={[x, 0.37, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.21, 0.24, 0.74, 24]} />
                <meshStandardMaterial {...woodMat} />
              </mesh>
            ))}
          </group>
        );
      case "kova-sofa":
        return (
          <group>
            <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.4, 0.09, 0.96]} />
              <meshStandardMaterial {...woodMat} />
            </mesh>
            {(
              [
                [-1.02, 0.07, 0.34],
                [1.02, 0.07, 0.34],
                [-1.02, 0.07, -0.34],
                [1.02, 0.07, -0.34],
              ] as Array<[number, number, number]>
            ).map((pos, i) => (
              <mesh key={i} position={pos} castShadow>
                <cylinderGeometry args={[0.045, 0.038, 0.14, 16]} />
                <meshStandardMaterial {...woodMat} />
              </mesh>
            ))}
            <mesh position={[-0.56, 0.36, 0.04]} castShadow receiveShadow>
              <boxGeometry args={[1.08, 0.24, 0.88]} />
              <meshStandardMaterial {...fabricMat} />
            </mesh>
            <mesh position={[0.56, 0.36, 0.04]} castShadow receiveShadow>
              <boxGeometry args={[1.08, 0.24, 0.88]} />
              <meshStandardMaterial {...fabricMat} />
            </mesh>
            <mesh position={[0, 0.68, -0.32]} castShadow receiveShadow>
              <boxGeometry args={[2.28, 0.48, 0.26]} />
              <meshStandardMaterial {...fabricMat} />
            </mesh>
            {[-1.12, 1.12].map((x, i) => (
              <mesh key={i} position={[x, 0.56, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.24, 0.36, 0.9]} />
                <meshStandardMaterial {...fabricMat} />
              </mesh>
            ))}
          </group>
        );
      case "vero-sideboard":
        return (
          <group>
            <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.2, 0.66, 0.58]} />
              <meshStandardMaterial {...woodMat} />
            </mesh>
            {Array.from({ length: 18 }).map((_, i) => (
              <mesh key={i} position={[-0.99 + i * 0.116, 0.54, 0.295]} castShadow>
                <boxGeometry args={[0.065, 0.58, 0.025]} />
                <meshStandardMaterial {...woodMat} />
              </mesh>
            ))}
            {[-0.22, 0.22].map((x, i) => (
              <mesh key={i} position={[x, 0.54, 0.32]}>
                <boxGeometry args={[0.02, 0.18, 0.025]} />
                <meshStandardMaterial {...LINEA_BRASS_MATERIAL} />
              </mesh>
            ))}
            {(
              [
                [-0.86, 0.11, 0.18],
                [0.86, 0.11, 0.18],
                [-0.86, 0.11, -0.18],
                [0.86, 0.11, -0.18],
              ] as Array<[number, number, number]>
            ).map((pos, i) => (
              <mesh key={i} position={pos} castShadow>
                <cylinderGeometry args={[0.04, 0.028, 0.22, 16]} />
                <meshStandardMaterial {...woodMat} />
              </mesh>
            ))}
          </group>
        );
      case "lumen-lamp":
        return (
          <group>
            <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.24, 0.26, 0.32, 32]} />
              <meshStandardMaterial {...woodMat} />
            </mesh>
            <mesh position={[0, 0.96, 0]} castShadow>
              <cylinderGeometry args={[0.022, 0.022, 1.35, 20]} />
              <meshStandardMaterial {...LINEA_BRASS_MATERIAL} />
            </mesh>
            <mesh position={[0, 1.62, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.34, 0.44, 32]} />
              <meshStandardMaterial
                color={upholstery.hex}
                roughness={0.95}
                emissive={LINEA_SCENE_COLORS.lampEmissive}
                emissiveIntensity={0.42}
              />
            </mesh>
          </group>
        );
      case "nori-coffee":
        return (
          <group>
            <mesh position={[0, 0.38, 0]} scale={[1.45, 1, 0.85]} castShadow receiveShadow>
              <cylinderGeometry args={[0.72, 0.72, 0.08, 48]} />
              <meshStandardMaterial {...woodMat} />
            </mesh>
            {[-0.48, 0.48].map((x, i) => (
              <mesh key={i} position={[x, 0.17, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.16, 0.22, 0.34, 24]} />
                <meshStandardMaterial {...woodMat} />
              </mesh>
            ))}
          </group>
        );
      case "sora-lounge":
      default:
        return (
          <group>
            {(
              [
                [-0.46, 0.22, 0.38],
                [0.46, 0.22, 0.38],
                [-0.46, 0.22, -0.38],
                [0.46, 0.22, -0.38],
              ] as Array<[number, number, number]>
            ).map((pos, i) => (
              <mesh key={i} position={pos} castShadow>
                <cylinderGeometry args={[0.042, 0.03, 0.44, 16]} />
                <meshStandardMaterial {...woodMat} />
              </mesh>
            ))}
            {[-0.48, 0.48].map((x, i) => (
              <mesh key={i} position={[x, 0.56, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.075, 0.065, 0.88]} />
                <meshStandardMaterial {...woodMat} />
              </mesh>
            ))}
            {[-0.48, 0.48].map((x, i) => (
              <mesh key={i} position={[x, 0.44, 0.38]} castShadow>
                <cylinderGeometry args={[0.034, 0.032, 0.24, 16]} />
                <meshStandardMaterial {...woodMat} />
              </mesh>
            ))}
            <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.92, 0.07, 0.84]} />
              <meshStandardMaterial {...woodMat} />
            </mesh>
            <mesh position={[0, 0.47, 0.04]} castShadow receiveShadow>
              <boxGeometry args={[0.84, 0.16, 0.78]} />
              <meshStandardMaterial {...fabricMat} />
            </mesh>
            <mesh position={[0, 0.78, -0.32]} rotation={[-0.18, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.84, 0.52, 0.14]} />
              <meshStandardMaterial {...fabricMat} />
            </mesh>
          </group>
        );
    }
  };

  return <group ref={groupRef}>{renderPiece()}</group>;
}

export interface Linea3DShowcaseProps {
  isRTL: boolean;
  dzdSymbol: string;
  labels: Linea3DLabels;
}

export default function Linea3DShowcase({ isRTL, dzdSymbol, labels }: Linea3DShowcaseProps) {
  const [appMode, setAppMode] = useState<"configurator" | "catalog">("configurator");
  const [selectedProduct, setSelectedProduct] = useState<LineaProductSpec>(LINEA_CATALOG[0]);
  const [material, setMaterial] = useState<LineaMaterialSpec>(LINEA_MATERIALS[0]);
  const [upholstery, setUpholstery] = useState<LineaUpholsterySpec>(LINEA_UPHOLSTERIES[1]);
  const [sizeId, setSizeId] = useState<LineaSizeId>("standard");
  const [viewMode, setViewMode] = useState<LineaViewModeId>("360");
  const [currency, setCurrency] = useState<"USD" | "DZD">("DZD");
  const [zoomSignal, setZoomSignal] = useState<{ type: "in" | "out" | "reset"; id: number } | null>(null);
  const [specsExpanded, setSpecsExpanded] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<LineaCategoryId>("All");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const [favorites, setFavorites] = useState<LineaProductId[]>([]);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [addedToast, setAddedToast] = useState(false);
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

  const dimOptions = LINEA_DIMENSIONS_MAP[selectedProduct.dimGroup] || LINEA_DIMENSIONS_MAP.seating;
  const activeDim = dimOptions.find((d) => d.id === sizeId) || dimOptions[1];

  const livePriceUsd =
    selectedProduct.basePriceUsd +
    material.priceDelta +
    activeDim.priceDelta +
    (selectedProduct.hasUpholstery ? upholstery.priceDelta : 0);

  const isFavorited = favorites.includes(selectedProduct.id);
  const productCopy = labels.products[selectedProduct.id];

  const toggleFavorite = (id: LineaProductId) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectProduct = (item: LineaProductSpec) => {
    setSelectedProduct(item);
    setSizeId("standard");
    setViewMode("360");
    setAppMode("configurator");
  };

  const addToCart = () => {
    const key =
      selectedProduct.id +
      "-" +
      material.id +
      "-" +
      (selectedProduct.hasUpholstery ? upholstery.id : "none") +
      "-" +
      activeDim.id;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          product: selectedProduct,
          material,
          upholstery: selectedProduct.hasUpholstery ? upholstery : null,
          sizeId: activeDim.id,
          unitPriceUsd: livePriceUsd,
          qty: 1,
        },
      ];
    });

    setAddedToast(true);
    window.setTimeout(() => setAddedToast(false), 1500);
    setCartOpen(true);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartSubtotalUsd = cart.reduce((sum, i) => sum + i.unitPriceUsd * i.qty, 0);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return LINEA_CATALOG.filter((item) => {
      const copy = labels.products[item.id];
      const matchCat = categoryFilter === "All" || item.category === categoryFilter;
      const matchSearch =
        copy.name.toLowerCase().includes(q) || copy.tagline.toLowerCase().includes(q);
      return matchCat && matchSearch;
    }).sort((a, b) => {
      if (sortBy === "price-asc") return a.basePriceUsd - b.basePriceUsd;
      if (sortBy === "price-desc") return b.basePriceUsd - a.basePriceUsd;
      return a.featured - b.featured;
    });
  }, [categoryFilter, searchQuery, sortBy, labels.products]);

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className={
        "min-h-[100svh] w-full bg-stone-100 text-stone-900 overflow-x-clip " +
        (appMode === "configurator" ? "lg:h-[100svh] lg:overflow-hidden flex flex-col" : "")
      }
    >
      <header className="w-full h-16 px-4 sm:px-8 flex items-center justify-between border-b border-stone-300 bg-stone-100/90 backdrop-blur-md sticky top-0 z-30 shrink-0 gap-2">
        <button
          type="button"
          onClick={() => setAppMode("configurator")}
          className="text-2xl sm:text-3xl font-medium tracking-tight leading-none text-stone-900 min-h-[44px] inline-flex items-center shrink-0"
        >
          {labels.brandWordmark}
        </button>

        <div className="flex items-center p-1 rounded-full bg-stone-200 border border-stone-300">
          {(["configurator", "catalog"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setAppMode(m)}
              className={
                "min-h-[36px] px-3 sm:px-5 rounded-full text-xs font-medium transition-all " +
                (appMode === m ? TAB_ACTIVE_CLASS : TAB_IDLE_CLASS)
              }
            >
              {m === "configurator" ? labels.modeConfigurator : labels.modeCatalog}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setFavoritesOpen(true)}
            aria-label={labels.openFavoritesAria}
            className="relative w-11 h-11 rounded-full hover:bg-stone-200 inline-flex items-center justify-center transition-colors"
          >
            <Heart className={favorites.length > 0 ? HEART_ACTIVE_CLASS : HEART_IDLE_CLASS} />
            {favorites.length > 0 && (
              <span className="absolute top-1 end-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-700 text-white text-[10px] inline-flex items-center justify-center tabular-nums">
                {favorites.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={labels.openCartAria}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-full bg-stone-900 text-white text-xs font-medium hover:bg-stone-800 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">{cartCount}</span>
          </button>
        </div>
      </header>

      {appMode === "configurator" ? (
        <div className="flex-1 w-full p-4 sm:p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:overflow-hidden">
          <aside className="lg:col-span-4 bg-white border border-stone-300 rounded-3xl p-5 sm:p-7 flex flex-col justify-between lg:overflow-y-auto order-2 lg:order-1">
            <div className="space-y-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-amber-700 font-medium">
                  {labels.categories[selectedProduct.category]}
                </p>
                <div className="flex items-start justify-between gap-3 mt-1">
                  <h1 className="text-3xl sm:text-4xl leading-tight text-stone-900 font-medium">
                    {productCopy.name}
                  </h1>
                  <div className="text-end shrink-0">
                    <p className="text-xl font-medium tracking-tight text-stone-900 tabular-nums" dir="ltr">
                      {formatLineaPrice(livePriceUsd, currency, dzdSymbol)}
                    </p>
                    <div className="inline-flex items-center rounded-full border border-stone-300 p-0.5 mt-1">
                      {(["USD", "DZD"] as const).map((cur) => (
                        <button
                          key={cur}
                          type="button"
                          disabled onClick={() => setCurrency("DZD")}
                          className={
                            "min-h-[28px] px-2 rounded-full text-[10px] font-medium transition-colors " +
                            (currency === cur ? CUR_ACTIVE_CLASS : CUR_IDLE_CLASS)
                          }
                        >
                          {cur}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed mt-2">{productCopy.tagline}</p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-stone-200">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="uppercase tracking-[0.16em] text-stone-600">{labels.materialLabel}</span>
                  <span className="font-medium text-stone-900">{labels.materials[material.id]}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {LINEA_MATERIALS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMaterial(m)}
                      title={labels.materials[m.id]}
                      aria-label={labels.materials[m.id]}
                      className={
                        "min-h-[44px] rounded-xl border transition-all " +
                        (material.id === m.id ? MAT_ACTIVE_CLASS : MAT_IDLE_CLASS)
                      }
                      style={{ backgroundColor: m.hex }}
                    />
                  ))}
                </div>
              </div>

              {selectedProduct.hasUpholstery && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="uppercase tracking-[0.16em] text-stone-600">{labels.upholsteryLabel}</span>
                    <span className="font-medium text-stone-900">{labels.upholsteries[upholstery.id]}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {LINEA_UPHOLSTERIES.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setUpholstery(u)}
                        title={labels.upholsteries[u.id]}
                        aria-label={labels.upholsteries[u.id]}
                        className="w-11 h-11 inline-flex items-center justify-center rounded-full"
                      >
                        <span
                          className={
                            "w-8 h-8 rounded-full border transition-all block " +
                            (upholstery.id === u.id ? UPH_ACTIVE_CLASS : UPH_IDLE_CLASS)
                          }
                          style={{ backgroundColor: u.hex }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="uppercase tracking-[0.16em] text-stone-600">{labels.dimensionsLabel}</span>
                  <span className="font-medium text-stone-900 tabular-nums" dir="ltr">
                    {activeDim.dims}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {dimOptions.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSizeId(d.id)}
                      className={
                        "min-h-[44px] rounded-xl border text-xs font-medium transition-all " +
                        (sizeId === d.id ? SIZE_ACTIVE_CLASS : SIZE_IDLE_CLASS)
                      }
                    >
                      {labels.sizes[d.id]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-stone-200 pt-2">
                <button
                  type="button"
                  onClick={() => setSpecsExpanded((prev) => !prev)}
                  className="w-full min-h-[44px] flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-stone-600 hover:text-stone-900 transition-colors"
                >
                  <span>{labels.specsToggle}</span>
                  {specsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {specsExpanded && (
                  <div className="mt-2 space-y-2 text-xs text-stone-600">
                    <p>
                      <span className="text-stone-900 font-medium">{labels.originLabel}:</span> {productCopy.origin}
                    </p>
                    <p>
                      <span className="text-stone-900 font-medium">{labels.leadTimeLabel}:</span> {productCopy.leadTime}
                    </p>
                    <p>
                      <span className="text-stone-900 font-medium">{labels.careLabel}:</span> {productCopy.care}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={addToCart}
                className="flex-1 min-h-[48px] rounded-2xl bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center justify-center gap-2 transition-colors px-3"
              >
                {addedToast ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{labels.addedToCart}</span>
                  </>
                ) : (
                  <span>{labels.addToCart}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(selectedProduct.id)}
                aria-label={labels.toggleFavoriteAria}
                className="w-12 h-12 rounded-2xl border border-stone-300 hover:border-amber-700 inline-flex items-center justify-center transition-colors shrink-0"
              >
                <Heart className={isFavorited ? HEART_ACTIVE_CLASS : HEART_IDLE_CLASS} />
              </button>
            </div>
          </aside>

          <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-stone-300 bg-stone-200 min-h-[380px] sm:min-h-[460px] lg:min-h-0 order-1 lg:order-2">
            <CanvasErrorBoundary fallbackText={labels.webglUnavailable}>
              <Canvas
                shadows
                dpr={[1, 2]}
                camera={{ position: LINEA_CAMERA_PRESETS["360"].pos, fov: 35 }}
                gl={{
                  antialias: true,
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.08,
                }}
              >
                <color
                  attach="background"
                  args={[viewMode === "interior" ? LINEA_SCENE_COLORS.bgInterior : LINEA_SCENE_COLORS.bgStudio]}
                />
                <ambientLight intensity={0.72} color={LINEA_SCENE_COLORS.ambient} />
                <directionalLight
                  position={[5, 7, 5]}
                  intensity={1.55}
                  color={LINEA_SCENE_COLORS.keyLight}
                  castShadow
                  shadow-mapSize={[2048, 2048]}
                  shadow-bias={-0.0003}
                />
                <directionalLight position={[-4, 3, -3]} intensity={0.55} color={LINEA_SCENE_COLORS.coolFill} />

                <Environment resolution={256} frames={1}>
                  <Lightformer intensity={1.8} position={[0, 6, 4]} scale={[10, 4, 1]} color={LINEA_SCENE_COLORS.lightformerMain} />
                  <Lightformer intensity={1.1} position={[-6, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} color={LINEA_SCENE_COLORS.lightformerFill} />
                </Environment>

                <Suspense fallback={null}>
                  {viewMode === "interior" && <InteriorRoom />}
                  <FurnitureModel
                    product={selectedProduct}
                    material={material}
                    upholstery={upholstery}
                    dimScale={activeDim.scale}
                    viewMode={viewMode}
                    reducedMotion={reducedMotion}
                  />
                  {viewMode !== "interior" && (
                    <ContactShadows
                      position={[0, 0.005, 0]}
                      opacity={0.28}
                      scale={7}
                      blur={2.4}
                      far={3.5}
                      color={LINEA_SCENE_COLORS.shadow}
                    />
                  )}
                </Suspense>

                <OrbitControls
                  ref={(ctrl) => {
                    controlsRef.current = ctrl as unknown as { target: THREE.Vector3; update: () => void } | null;
                  }}
                  enablePan={false}
                  enableDamping
                  dampingFactor={0.055}
                  minDistance={1.15}
                  maxDistance={7.2}
                  maxPolarAngle={Math.PI / 2.02}
                />
                <CameraRig
                  viewMode={viewMode}
                  controlsRef={controlsRef}
                  zoomSignal={zoomSignal}
                  reducedMotion={reducedMotion}
                />
              </Canvas>
            </CanvasErrorBoundary>

            <div className="absolute top-3 end-3 flex items-center gap-1 bg-white/85 backdrop-blur-md border border-stone-300 rounded-full p-1">
              <button
                type="button"
                onClick={() => setZoomSignal({ type: "in", id: Date.now() })}
                aria-label={labels.zoomInAria}
                className="w-10 h-10 rounded-full hover:bg-stone-200 inline-flex items-center justify-center transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomSignal({ type: "out", id: Date.now() })}
                aria-label={labels.zoomOutAria}
                className="w-10 h-10 rounded-full hover:bg-stone-200 inline-flex items-center justify-center transition-colors"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomSignal({ type: "reset", id: Date.now() })}
                aria-label={labels.resetViewAria}
                className="w-10 h-10 rounded-full hover:bg-stone-200 inline-flex items-center justify-center transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="absolute bottom-3 start-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/90 backdrop-blur-md border border-stone-300 rounded-full p-1 max-w-[95%] overflow-x-auto">
              {LINEA_VIEW_MODES.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setViewMode(v)}
                  className={
                    "min-h-[40px] px-3.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-all inline-flex items-center gap-1.5 " +
                    (viewMode === v ? VIEW_ACTIVE_CLASS : VIEW_IDLE_CLASS)
                  }
                >
                  {v === "interior" && <Sparkles className="w-3 h-3" />}
                  <span>{labels.views[v]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-300 pb-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-amber-700 font-medium">
                {labels.collectionEyebrow}
              </p>
              <h1 className="text-3xl sm:text-5xl mt-1 font-medium">{labels.catalogHeading}</h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-500 absolute start-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={labels.searchPlaceholder}
                  className="h-11 ps-9 pe-4 rounded-full bg-white border border-stone-300 text-xs outline-none focus:border-amber-700 w-56"
                />
              </div>

              <div className="flex items-center gap-2 bg-white border border-stone-300 rounded-full px-3.5 h-11">
                <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")}
                  className="bg-transparent text-xs outline-none cursor-pointer"
                >
                  <option value="featured">{labels.sortFeatured}</option>
                  <option value="price-asc">{labels.sortPriceAsc}</option>
                  <option value="price-desc">{labels.sortPriceDesc}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {LINEA_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={
                  "min-h-[44px] px-4 rounded-full text-xs font-medium transition-all border whitespace-nowrap " +
                  (categoryFilter === cat ? CAT_ACTIVE_CLASS : CAT_IDLE_CLASS)
                }
              >
                {labels.categories[cat]}
              </button>
            ))}
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="py-20 text-center text-sm text-stone-600">{labels.emptyFilter}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
              {filteredCatalog.map((item) => {
                const fav = favorites.includes(item.id);
                const copy = labels.products[item.id];
                return (
                  <article
                    key={item.id}
                    className="group bg-white border border-stone-300 rounded-3xl p-5 flex flex-col justify-between transition-all hover:border-amber-700"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-amber-700 font-medium">
                          {labels.categories[item.category]}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(item.id)}
                          aria-label={labels.toggleFavoriteAria}
                          className="w-10 h-10 rounded-full hover:bg-stone-100 inline-flex items-center justify-center transition-colors"
                        >
                          <Heart className={fav ? HEART_ACTIVE_CLASS : HEART_IDLE_CLASS} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectProduct(item)}
                        className="w-full text-start space-y-2"
                      >
                        <h2 className="text-2xl font-medium text-stone-900 group-hover:text-amber-700 transition-colors">
                          {copy.name}
                        </h2>
                        <p className="text-xs text-stone-600 leading-relaxed">{copy.tagline}</p>
                      </button>
                    </div>

                    <div className="pt-6 mt-6 border-t border-stone-200 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium tabular-nums" dir="ltr">
                        {labels.fromLabel} {formatLineaPrice(item.basePriceUsd, currency, dzdSymbol)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(item)}
                        className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-stone-900 hover:text-amber-700 transition-colors"
                      >
                        <span>{labels.configureCta}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {favoritesOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setFavoritesOpen(false)} className="absolute inset-0 bg-stone-900/25 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm bg-white h-full p-6 flex flex-col border-s border-stone-300">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="text-2xl font-medium">
                {labels.savedTitle} ({favorites.length})
              </h2>
              <button
                type="button"
                onClick={() => setFavoritesOpen(false)}
                aria-label={labels.closeAria}
                className="w-11 h-11 rounded-full hover:bg-stone-100 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-5 space-y-4">
              {favorites.length === 0 ? (
                <p className="text-xs text-stone-600 pt-4">{labels.savedEmpty}</p>
              ) : (
                favorites.map((id) => {
                  const item = LINEA_CATALOG.find((x) => x.id === id);
                  if (!item) return null;
                  const copy = labels.products[item.id];
                  return (
                    <div key={id} className="flex items-center justify-between border-b border-stone-200 pb-4">
                      <div>
                        <p className="text-lg font-medium">{copy.name}</p>
                        <p className="text-xs text-stone-600 tabular-nums" dir="ltr">
                          {formatLineaPrice(item.basePriceUsd, currency, dzdSymbol)}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectProduct(item);
                            setFavoritesOpen(false);
                          }}
                          className="text-[11px] font-medium text-amber-700 hover:underline mt-1 min-h-[36px]"
                        >
                          {labels.openInConfigurator}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(id)}
                        aria-label={labels.removeAria}
                        className="w-11 h-11 inline-flex items-center justify-center text-stone-500 hover:text-stone-900"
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

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setCartOpen(false)} className="absolute inset-0 bg-stone-900/25 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white h-full p-6 flex flex-col border-s border-stone-300">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="text-2xl font-medium">
                {labels.cartTitle} ({cartCount})
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={labels.closeAria}
                className="w-11 h-11 rounded-full hover:bg-stone-100 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-5 space-y-5">
              {cart.length === 0 ? (
                <p className="text-xs text-stone-600 pt-4">{labels.cartEmpty}</p>
              ) : (
                cart.map((item) => {
                  const copy = labels.products[item.product.id];
                  return (
                    <div key={item.key} className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
                      <div className="space-y-1">
                        <h3 className="text-xl font-medium leading-tight">{copy.name}</h3>
                        <p className="text-[11px] text-stone-600">
                          {labels.materials[item.material.id]}
                          {item.upholstery ? " · " + labels.upholsteries[item.upholstery.id] : ""}
                          {" · " + labels.sizes[item.sizeId]}
                        </p>
                        <div className="flex items-center gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, -1)}
                            aria-label="-"
                            className="w-9 h-9 rounded-lg border border-stone-300 inline-flex items-center justify-center hover:border-stone-900"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs tabular-nums w-5 text-center">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, 1)}
                            aria-label="+"
                            className="w-9 h-9 rounded-lg border border-stone-300 inline-flex items-center justify-center hover:border-stone-900"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="text-end space-y-2">
                        <p className="text-sm font-medium tabular-nums" dir="ltr">
                          {formatLineaPrice(item.unitPriceUsd * item.qty, currency, dzdSymbol)}
                        </p>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, -item.qty)}
                          aria-label={labels.removeAria}
                          className="w-9 h-9 inline-flex items-center justify-center text-stone-500 hover:text-stone-900"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-stone-200 pt-5 space-y-3">
                <div className="flex justify-between text-xs text-stone-600">
                  <span>{labels.deliveryLabel}</span>
                  <span className="text-amber-700 font-medium">{labels.deliveryComplimentary}</span>
                </div>
                <div className="flex justify-between text-base font-medium">
                  <span>{labels.subtotalLabel}</span>
                  <span className="tabular-nums" dir="ltr">
                    {formatLineaPrice(cartSubtotalUsd, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderComplete(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full min-h-[48px] rounded-2xl bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-[0.18em] font-medium inline-flex items-center justify-center gap-2 transition-colors mt-2"
                >
                  <span>{labels.checkoutCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setCheckoutOpen(false)} className="absolute inset-0 bg-stone-900/35 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white rounded-3xl p-8 border border-stone-300">
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              aria-label={labels.closeAria}
              className="absolute top-4 end-4 w-11 h-11 rounded-full hover:bg-stone-100 inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            {orderComplete ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-stone-900 text-white mx-auto flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <h3 className="text-3xl font-medium">{labels.orderReservedTitle}</h3>
                <p className="text-xs text-stone-600 max-w-xs mx-auto leading-relaxed">
                  {labels.orderReservedBody}
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="px-8 min-h-[44px] rounded-2xl bg-stone-900 text-white text-xs uppercase tracking-[0.18em]"
                >
                  {labels.returnToStudio}
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setCart([]);
                  setOrderComplete(true);
                }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-3xl font-medium">{labels.checkoutCta}</h3>
                  <p className="text-[11px] text-stone-600 flex items-center gap-1 mt-1">
                    <Lock className="w-3 h-3" />
                    <span>{labels.checkoutSub}</span>
                  </p>
                </div>
                <input
                  required
                  type="text"
                  placeholder={labels.fullNamePlaceholder}
                  className="w-full h-11 border-b border-stone-300 text-xs outline-none focus:border-amber-700 bg-transparent"
                />
                <input
                  required
                  type="email"
                  placeholder={labels.emailPlaceholder}
                  className="w-full h-11 border-b border-stone-300 text-xs outline-none focus:border-amber-700 bg-transparent"
                />
                <input
                  required
                  type="text"
                  placeholder={labels.addressPlaceholder}
                  className="w-full h-11 border-b border-stone-300 text-xs outline-none focus:border-amber-700 bg-transparent"
                />
                <div className="flex justify-between pt-4 text-sm font-medium">
                  <span className="text-stone-600">{labels.totalDue}</span>
                  <span className="tabular-nums" dir="ltr">
                    {formatLineaPrice(cartSubtotalUsd, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-2xl bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-[0.18em] font-medium mt-2"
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
