import { createClient } from "@neon/neon-js";

export const neon = createClient({
    auth: {
        url: process.env.EXPO_PUBLIC_NEON_AUTH_URL!
    },
    dataApi: {
        url: process.env.EXPO_PUBLIC_NEON_DATA_API_URL!
    }
});
