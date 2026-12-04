import { eq } from "drizzle-orm";
import type { AppDb } from "../../../cod-shared/db/client";
import { stores, storeSettings } from "../../../cod-shared/db/schema";

export interface StoreLegalSettingsData {
  storeId: string;
  storeName: string;
  privacyPolicy: string;
  returnExchangePolicy: string;
  termsOfService: string;
  aboutUs: string;
  contactPhone: string;
  contactEmail: string;
  businessAddress: string;
  returnWindowDays: number;
  customDomain: string | null;
  domainStatus: string;
  updatedAt: string;
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  snapchatUrl: string;
  supportPhone: string;
}

export function generateAlgerianCodPolicies(input: {
  storeName: string;
  contactPhone: string;
  contactEmail: string;
  businessAddress: string;
  returnWindowDays: number;
}) {
  const name = input.storeName.trim() || "Store";
  const phone = input.contactPhone.trim() || "0550 00 00 00";
  const email = input.contactEmail.trim() || "contact@store.dz";
  const address = input.businessAddress.trim() || "Algérie / الجزائر";
  const days = Math.max(1, Math.min(30, Math.round(input.returnWindowDays || 7)));

  const privacyPolicy = [
    `سياسة الخصوصية — ${name}`,
    `نحترم خصوصيتك في ${name}. تُستخدم المعلومات التي تقدمها عند الطلب (الاسم، رقم الهاتف، الولاية، البلدية والعنوان) حصراً لتأكيد طلبيتك وشحنها إليك عبر شركات التوصيل المعتمدة في الجزائر. لا نطلب أي بطاقة بنكية ولا نبيع بياناتك لأي طرف ثالث.`,
    `للاستفسار أو طلب حذف بياناتك: ${phone} | ${email}`,
    ``,
    `Politique de confidentialité — ${name}`,
    `Chez ${name}, vos données personnelles (nom, téléphone, wilaya, commune et adresse) sont collectées uniquement pour confirmer et livrer votre commande en paiement à la livraison (COD) en Algérie. Aucune donnée bancaire n'est demandée et aucune information n'est vendue à des tiers.`,
    `Contact : ${phone} | ${email}`,
  ].join("\n");

  const returnExchangePolicy = [
    `سياسة الاستبدال والاسترجاع — ${name}`,
    `يحق للزبون معاينة المنتج عند الاستلام قبل الدفع. في حال وجود خلل مصنعي أو عدم مطابقة للطلب، يمكنك طلب الاستبدال أو الاسترجاع خلال ${days} أيام من تاريخ الاستلام شرط بقاء المنتج في حالته الأصلية وتغليفه.`,
    `للتواصل وطلب الاستبدال: ${phone} | ${email}`,
    ``,
    `Politique de retour et d'échange — ${name}`,
    `Le client peut vérifier son colis à la livraison avant paiement. En cas de défaut ou d'erreur de commande, vous disposez d'un délai de ${days} jours après réception pour demander un échange ou un retour (produit non utilisé dans son emballage d'origine).`,
    `Contact : ${phone} | ${email}`,
  ].join("\n");

  const termsOfService = [
    `شروط الاستخدام — ${name}`,
    `باستخدامك لموقع ${name} وتقديم طلب شراء، فإنك توافق على تقديم رقم هاتف جزائري صحيح لتأكيد الطلبية قبل الشحن. يتم الدفع نقداً عند الاستلام (Cash on Delivery) بالدينار الجزائري.`,
    `العنوان: ${address} | الهاتف: ${phone}`,
    ``,
    `Conditions d'utilisation — ${name}`,
    `En passant commande sur ${name}, vous vous engagez à fournir un numéro de téléphone valide pour la confirmation. Le paiement s'effectue en espèces à la livraison (COD) en Dinar Algérien (DZD).`,
    `Adresse : ${address} | Téléphone : ${phone}`,
  ].join("\n");

  const aboutUs = [
    `من نحن — ${name}`,
    `مرحباً بكم في ${name}، متجركم الإلكتروني الموثوق في الجزائر مع خدمة الدفع عند الاستلام والتوصيل السريع إلى جميع الولايات الـ 58.`,
    `العنوان: ${address} | الهاتف: ${phone} | البريد الإلكتروني: ${email}`,
    ``,
    `À propos de ${name}`,
    `Bienvenue chez ${name}, votre boutique en ligne en Algérie avec paiement à la livraison et expédition rapide vers les 58 wilayas.`,
    `Adresse : ${address} | Tél : ${phone} | Email : ${email}`,
  ].join("\n");

  return {
    privacyPolicy,
    returnExchangePolicy,
    termsOfService,
    aboutUs,
  };
}

export async function getStoreLegalSettings(db: AppDb): Promise<StoreLegalSettingsData | null> {
  const [store] = await db.select().from(stores).limit(1);
  if (!store) return null;

  const [settings] = await db
    .select()
    .from(storeSettings)
    .where(eq(storeSettings.storeId, store.id))
    .limit(1);

  if (!settings) {
    const generated = generateAlgerianCodPolicies({
      storeName: store.name,
      contactPhone: "",
      contactEmail: "",
      businessAddress: "",
      returnWindowDays: 7,
    });
    return {
      storeId: store.id,
      storeName: store.name,
      ...generated,
      contactPhone: "",
      contactEmail: "",
      businessAddress: "",
      returnWindowDays: 7,
      customDomain: store.domain ?? null,
      domainStatus: "pending_dns",
      whatsappNumber: "",
      facebookUrl: "",
      instagramUrl: "",
      tiktokUrl: "",
      snapchatUrl: "",
      supportPhone: "",
      updatedAt: store.updatedAt,
    };
  }

  return {
    storeId: store.id,
    storeName: store.name,
    privacyPolicy: settings.privacyPolicy,
    returnExchangePolicy: settings.returnExchangePolicy,
    termsOfService: settings.termsOfService,
    aboutUs: settings.aboutUs,
    contactPhone: settings.contactPhone,
    contactEmail: settings.contactEmail,
    businessAddress: settings.businessAddress,
    returnWindowDays: settings.returnWindowDays,
    customDomain: settings.customDomain ?? store.domain ?? null,
    domainStatus: settings.domainStatus,
    whatsappNumber: settings.whatsappNumber ?? "",
    facebookUrl: settings.facebookUrl ?? "",
    instagramUrl: settings.instagramUrl ?? "",
    tiktokUrl: settings.tiktokUrl ?? "",
    snapchatUrl: settings.snapchatUrl ?? "",
    supportPhone: settings.supportPhone ?? "",
    updatedAt: settings.updatedAt,
  };
}

export async function upsertStoreLegalSettings(
  db: AppDb,
  input: Partial<{
    privacyPolicy: string;
    returnExchangePolicy: string;
    termsOfService: string;
    aboutUs: string;
    contactPhone: string;
    contactEmail: string;
    businessAddress: string;
    returnWindowDays: number;
    customDomain: string | null;
    domainStatus: string;
    whatsappNumber: string;
    facebookUrl: string;
    instagramUrl: string;
    tiktokUrl: string;
    snapchatUrl: string;
    supportPhone: string;
  }>
): Promise<StoreLegalSettingsData | null> {
  const [store] = await db.select().from(stores).limit(1);
  if (!store) return null;

  const now = new Date().toISOString();
  const [existing] = await db
    .select()
    .from(storeSettings)
    .where(eq(storeSettings.storeId, store.id))
    .limit(1);

  if (!existing) {
    await db.insert(storeSettings).values({
      storeId: store.id,
      privacyPolicy: input.privacyPolicy ?? "",
      returnExchangePolicy: input.returnExchangePolicy ?? "",
      termsOfService: input.termsOfService ?? "",
      aboutUs: input.aboutUs ?? "",
      contactPhone: input.contactPhone ?? "",
      contactEmail: input.contactEmail ?? "",
      businessAddress: input.businessAddress ?? "",
      returnWindowDays: input.returnWindowDays ?? 7,
      customDomain: input.customDomain ?? store.domain ?? null,
      domainStatus: input.domainStatus ?? "pending_dns",
      whatsappNumber: input.whatsappNumber ?? "",
      facebookUrl: input.facebookUrl ?? "",
      instagramUrl: input.instagramUrl ?? "",
      tiktokUrl: input.tiktokUrl ?? "",
      snapchatUrl: input.snapchatUrl ?? "",
      supportPhone: input.supportPhone ?? "",
      updatedAt: now,
    });
  } else {
    await db
      .update(storeSettings)
      .set({
        ...(input.privacyPolicy !== undefined ? { privacyPolicy: input.privacyPolicy } : {}),
        ...(input.returnExchangePolicy !== undefined ? { returnExchangePolicy: input.returnExchangePolicy } : {}),
        ...(input.termsOfService !== undefined ? { termsOfService: input.termsOfService } : {}),
        ...(input.aboutUs !== undefined ? { aboutUs: input.aboutUs } : {}),
        ...(input.contactPhone !== undefined ? { contactPhone: input.contactPhone } : {}),
        ...(input.contactEmail !== undefined ? { contactEmail: input.contactEmail } : {}),
        ...(input.businessAddress !== undefined ? { businessAddress: input.businessAddress } : {}),
        ...(input.returnWindowDays !== undefined ? { returnWindowDays: input.returnWindowDays } : {}),
        ...(input.customDomain !== undefined ? { customDomain: input.customDomain } : {}),
        ...(input.domainStatus !== undefined ? { domainStatus: input.domainStatus } : {}),
        ...(input.whatsappNumber !== undefined ? { whatsappNumber: input.whatsappNumber } : {}),
        ...(input.facebookUrl !== undefined ? { facebookUrl: input.facebookUrl } : {}),
        ...(input.instagramUrl !== undefined ? { instagramUrl: input.instagramUrl } : {}),
        ...(input.tiktokUrl !== undefined ? { tiktokUrl: input.tiktokUrl } : {}),
        ...(input.snapchatUrl !== undefined ? { snapchatUrl: input.snapchatUrl } : {}),
        ...(input.supportPhone !== undefined ? { supportPhone: input.supportPhone } : {}),
        updatedAt: now,
      })
      .where(eq(storeSettings.storeId, store.id));
  }

  return getStoreLegalSettings(db);
}

export async function checkDomainDnsAndSsl(domainRaw: string, targetCname = "edge.wocart.dz") {
  const domain = domainRaw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  let dnsResolved = false;
  let sslActive = false;

  if (domain && domain.includes(".")) {
    try {
      const dohRes = await fetch(
        `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=CNAME`,
        { headers: { Accept: "application/dns-json" } }
      );
      if (dohRes.ok) {
        const doh = (await dohRes.json()) as { Answer?: Array<{ data?: string }> };
        dnsResolved = Array.isArray(doh.Answer) && doh.Answer.length > 0;
      }
    } catch {
      dnsResolved = false;
    }

    try {
      const httpsRes = await fetch(`https://${domain}`, { method: "HEAD" });
      sslActive = httpsRes.ok || httpsRes.status < 500;
    } catch {
      sslActive = false;
    }
  }

  const status = sslActive ? "ssl_active" : "pending_dns";
  return {
    domain,
    targetCname,
    dnsResolved,
    sslActive,
    status,
    checkedAt: new Date().toISOString(),
  };
}
