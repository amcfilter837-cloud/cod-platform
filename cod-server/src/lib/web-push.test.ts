import { describe, expect, it, vi } from "vitest";
import { createVapidJwt, encryptPushPayload, sendWebPush } from "./web-push";

function b64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

describe("Web Crypto VAPID & RFC 8291 Web Push", () => {
  it("signs a valid ES256 VAPID JWT and encrypts an aes128gcm payload", async () => {
    // Generate valid P-256 VAPID keys and subscriber ECDH keys via Web Crypto
    const vapidPair = (await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    )) as CryptoKeyPair;
    const vapidJwk = (await crypto.subtle.exportKey("jwk", vapidPair.privateKey)) as { d: string };
    const vapidPubRaw = new Uint8Array((await crypto.subtle.exportKey("raw", vapidPair.publicKey)) as ArrayBuffer);
    const vapidPubB64 = b64Url(vapidPubRaw);

    const uaPair = (await crypto.subtle.generateKey(
      { name: "ECDH", namedCurve: "P-256" },
      true,
      ["deriveBits"],
    )) as CryptoKeyPair;
    const uaPubB64 = b64Url(new Uint8Array((await crypto.subtle.exportKey("raw", uaPair.publicKey)) as ArrayBuffer));
    const authB64 = b64Url(crypto.getRandomValues(new Uint8Array(16)));

    const jwt = await createVapidJwt("https://fcm.googleapis.com/fcm/send/abc", vapidPubB64, vapidJwk.d, "mailto:test@wocart.dz");
    expect(jwt.split(".").length).toBe(3);

    const encrypted = await encryptPushPayload(JSON.stringify({ title: "New Order #1042" }), uaPubB64, authB64);
    expect(encrypted.byteLength).toBeGreaterThan(86);

    const mockFetch: typeof fetch = vi.fn(async (_url, init) => {
      const headers = init?.headers as Record<string, string>;
      expect(headers.Authorization).toContain("vapid t=");
      expect(headers["Content-Encoding"]).toBe("aes128gcm");
      return new Response(null, { status: 201 });
    });

    const res = await sendWebPush(
      mockFetch,
      { endpoint: "https://fcm.googleapis.com/fcm/send/abc", p256dh: uaPubB64, auth: authB64 },
      { title: "New Order #1042", body: "4,500 DZD", url: "/orders" },
      { publicKey: vapidPubB64, privateKey: vapidJwk.d, subject: "mailto:test@wocart.dz" },
    );
    expect(res.ok).toBe(true);
    expect(res.status).toBe(201);
  });
});
