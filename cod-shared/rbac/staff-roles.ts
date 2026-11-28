import { SCOPES, type Scope } from "./scopes";

export const STAFF_ROLE_KEYS = [
  "owner",
  "confirmation_agent",
  "warehouse_packer",
  "media_buyer",
] as const;

export type StaffRoleKey = (typeof STAFF_ROLE_KEYS)[number];

export interface StaffRolePreset {
  key: StaffRoleKey;
  nameAr: string;
  nameFr: string;
  nameEn: string;
  hideFinancialCosts: boolean;
  scopes: readonly Scope[];
}

export const STAFF_ROLE_PRESETS: Record<StaffRoleKey, StaffRolePreset> = {
  owner: {
    key: "owner",
    nameAr: "المدير العام",
    nameFr: "Propriétaire / Gérant",
    nameEn: "Owner (Full Access)",
    hideFinancialCosts: false,
    scopes: Object.values(SCOPES),
  },
  confirmation_agent: {
    key: "confirmation_agent",
    nameAr: "موظف تأكيد",
    nameFr: "Agent de confirmation",
    nameEn: "Confirmation Agent",
    hideFinancialCosts: true,
    scopes: [
      SCOPES.ORDERS_READ,
      SCOPES.ORDERS_UPDATE,
      SCOPES.CUSTOMERS_READ,
      SCOPES.PRODUCTS_READ,
    ],
  },
  warehouse_packer: {
    key: "warehouse_packer",
    nameAr: "عامل تغليف ومخزون",
    nameFr: "Préparateur / Stock",
    nameEn: "Warehouse & Packer",
    hideFinancialCosts: true,
    scopes: [
      SCOPES.ORDERS_READ,
      SCOPES.ORDERS_UPDATE,
      SCOPES.DELIVERY_READ,
      SCOPES.PRODUCTS_READ,
      SCOPES.PRODUCTS_MANAGE,
    ],
  },
  media_buyer: {
    key: "media_buyer",
    nameAr: "مدير إعلانات",
    nameFr: "Media Buyer",
    nameEn: "Media Buyer",
    hideFinancialCosts: false,
    scopes: [
      SCOPES.DASHBOARD_VIEW,
      SCOPES.LANDING_PAGES_READ,
      SCOPES.LANDING_PAGES_MANAGE,
      SCOPES.PRODUCTS_READ,
    ],
  },
};

export function getStaffRolePreset(key?: string | null): StaffRolePreset {
  if (key && key in STAFF_ROLE_PRESETS) {
    return STAFF_ROLE_PRESETS[key as StaffRoleKey];
  }
  return STAFF_ROLE_PRESETS.owner;
}

export function canViewFinancialCosts(staffRole?: string | null): boolean {
  return !getStaffRolePreset(staffRole).hideFinancialCosts;
}
