import { createClient } from "@neon/neon-js";

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;
const dataApiUrl = import.meta.env.VITE_NEON_DATA_API_URL;

if (!authUrl || !dataApiUrl) {
  throw new Error(
    "Set VITE_NEON_AUTH_URL and VITE_NEON_DATA_API_URL in admin/.env.local.",
  );
}

export const neon = createClient({
  auth: { url: authUrl },
  dataApi: { url: dataApiUrl },
});
