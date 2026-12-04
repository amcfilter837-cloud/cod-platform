/**
 * Vitest config.
 *
 * Uses Astro's `getViteConfig` so `.astro` components can be imported and
 * rendered through the Container API (`astro/container`). That is what lets
 * ProductInfo's description branch — sanitised HTML vs escaped text — be tested
 * against the real component instead of a hand-written stand-in.
 *
 * `environment: "happy-dom"` is kept for the DOM-based script tests. Tests that
 * render an `.astro` component must opt into node with a
 * `// @vitest-environment node` docblock: under happy-dom the Astro plugin
 * resolves `.astro` imports to the browser stub, which throws.
 */
/// <reference types="vitest/config" />
import vercel from "@astrojs/vercel";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";
import { fontProviders, getViteConfig } from "astro/config";
import themeFonts from "./src/theme/fonts.json" with { type: "json" };

export default getViteConfig(
  {
    vite: { plugins: [tailwindcss()] },
    test: {
      environment: "happy-dom",
      globals: true,
      testTimeout: 30_000,
    },
  } as any,
  {
    configFile: false,
    output: "server",
    adapter: vercel(),
    integrations: [icon(), react()],
    fonts: themeFonts.map((font) => ({
      name: font.family,
      cssVariable: font.cssVariable,
      provider: fontProviders.google(),
      weights: font.weights,
      styles: ["normal"],
      subsets: ["arabic", "latin"],
      fallbacks: ["system-ui", "sans-serif"],
    })) as any,
  },
);
