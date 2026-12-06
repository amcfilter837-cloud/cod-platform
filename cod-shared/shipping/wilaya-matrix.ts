import { WILAYA_ROWS } from "../places/algeria";
import { DEFAULT_WILAYA_SHIPPING_RATES } from "../starter/shipping";

export interface WilayaShippingRate {
  wilaya_id: number;
  wilaya_code: string;
  name: string;
  name_ar: string;
  domicile_fee: number;
  stop_desk_fee: number;
  home_enabled: boolean;
  stop_desk_enabled: boolean;
  is_customized: boolean;
}

export interface CustomWilayaRuleInput {
  wilayaId: number;
  homePrice: number;
  stopDeskPrice: number;
  homeEnabled?: boolean;
  stopDeskEnabled?: boolean;
}

export function getDefaultWilayaFees(wilayaId: number): {
  domicile_fee: number;
  stop_desk_fee: number;
} {
  const rate = DEFAULT_WILAYA_SHIPPING_RATES[wilayaId];
  return {
    domicile_fee: rate?.home ?? 700,
    stop_desk_fee: rate?.stopDesk ?? 450,
  };
}

export function resolveWilayaFeesWithFallback(
  wilayaId: number,
  rule?: CustomWilayaRuleInput | null,
): {
  domicile_fee: number;
  stop_desk_fee: number;
  home_enabled: boolean;
  stop_desk_enabled: boolean;
  is_customized: boolean;
} {
  if (rule) {
    return {
      domicile_fee: rule.homePrice,
      stop_desk_fee: rule.stopDeskPrice,
      home_enabled: rule.homeEnabled ?? true,
      stop_desk_enabled: rule.stopDeskEnabled ?? true,
      is_customized: true,
    };
  }
  const defaults = getDefaultWilayaFees(wilayaId);
  return {
    domicile_fee: defaults.domicile_fee,
    stop_desk_fee: defaults.stop_desk_fee,
    home_enabled: true,
    stop_desk_enabled: true,
    is_customized: false,
  };
}

export function buildWilayaShippingMatrix(
  customRules: readonly CustomWilayaRuleInput[] = [],
): WilayaShippingRate[] {
  const byWilaya = new Map<number, CustomWilayaRuleInput>();
  for (const rule of customRules) {
    byWilaya.set(rule.wilayaId, rule);
  }

  return WILAYA_ROWS.map(([id, name, nameAr]) => {
    const resolved = resolveWilayaFeesWithFallback(id, byWilaya.get(id));
    return {
      wilaya_id: id,
      wilaya_code: String(id).padStart(2, "0"),
      name,
      name_ar: nameAr,
      ...resolved,
    };
  });
}
