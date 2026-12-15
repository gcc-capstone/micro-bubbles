import * as SecureStore from "expo-secure-store";
import type { UserProfileInput } from "./auth";

type PendingProfile = {
    userId: string;
    profile: UserProfileInput;
    awaitingVerification: boolean;
    expiresAt: number;
};

const key = "bubbles.pendingProfile.v1";
const day = 24 * 60 * 60 * 1000;
let cached: PendingProfile | null | undefined;

async function save(draft: PendingProfile | null) {
    cached = draft;
    // Registration can still finish in memory on web or if the device store fails.
    try {
        if (!await SecureStore.isAvailableAsync()) return;
        if (draft) await SecureStore.setItemAsync(key, JSON.stringify(draft));
        else await SecureStore.deleteItemAsync(key);
    } catch {
        console.warn("Could not update the saved registration on this device.");
    }
}

async function read() {
    if (cached === undefined) {
        try {
            const value = await SecureStore.isAvailableAsync() && await SecureStore.getItemAsync(key);
            cached = value ? JSON.parse(value) as PendingProfile : null;
        } catch {
            return null;
        }
    }
    if (cached && cached.expiresAt <= Date.now()) {
        await save(null);
        return null;
    }
    return cached;
}

export function rememberProfile(userId: string, profile: UserProfileInput) {
    return save({ userId, profile, awaitingVerification: true, expiresAt: Date.now() + day });
}

export async function pendingVerificationEmail() {
    const draft = await read();
    return draft?.awaitingVerification ? draft.profile.email : null;
}

export async function markVerified(email: string) {
    const draft = await read();
    if (draft && draft.profile.email.toLowerCase() === email.toLowerCase()) {
        await save({ ...draft, awaitingVerification: false });
    }
}

export async function getPendingProfile(user: { id: string; email: string }) {
    const draft = await read();
    if (draft?.userId !== user.id || draft.profile.email.toLowerCase() !== user.email.toLowerCase()) {
        return null;
    }
    return { ...draft.profile, email: user.email };
}

export async function clearPendingProfile(userId: string) {
    if ((await read())?.userId === userId) await save(null);
}
