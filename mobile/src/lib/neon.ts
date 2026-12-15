import "./crypto-polyfill";
import "./response-polyfill";
import { BetterAuthVanillaAdapter, createClient } from "@neon/neon-js";

const authUrl = process.env.EXPO_PUBLIC_NEON_AUTH_URL;
const dataUrl = process.env.EXPO_PUBLIC_NEON_DATA_API_URL;
const appOrigin = process.env.EXPO_PUBLIC_APP_ORIGIN ?? "https://turingchoir.com";

if (!authUrl?.startsWith("https://") || !dataUrl?.startsWith("https://")) {
  throw new Error("Set both Neon HTTPS URLs in .env using .env.example.");
}

export const neon = createClient({
  auth: {
    url: authUrl,
    adapter: BetterAuthVanillaAdapter({
      fetchOptions: { headers: { Origin: appOrigin } },
    }),
  },
  dataApi: { url: dataUrl },
});
