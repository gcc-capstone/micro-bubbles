import { createClient } from "@neon/neon-js";

const authUrl = process.env.EXPO_PUBLIC_NEON_AUTH_URL;
const dataUrl = process.env.EXPO_PUBLIC_NEON_DATA_API_URL;

if (!authUrl?.startsWith("https://") || !dataUrl?.startsWith("https://")) {
  throw new Error("Set both Neon HTTPS URLs in .env using .env.example.");
}

export const neon = createClient({
  auth: { url: authUrl },
  dataApi: { url: dataUrl },
});
