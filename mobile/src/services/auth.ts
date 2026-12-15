import { neon } from "../lib/neon";
import { clearPendingProfile, getPendingProfile, markVerified, rememberProfile } from "./pendingProfile";

type AuthUser = {
    id: string;
    name: string;
    email: string;
    emailVerified?: boolean;
};

export const profileErrors = {
    username: "That username is taken. Choose another one.",
    phone: "That phone number is already in use.",
    email: "That email address is already in use.",
    save: "Could not save your profile. Check your details and try again.",
};
export type ProfileIssue = keyof typeof profileErrors;

export type UserProfileInput = {
    username: string;
    phone: string;
    email: string;
    firstName: string;
    lastName: string;
};

function unwrapAuthResult<T>(result: { data: unknown; error?: unknown }): T {
    if (result.error) {
        const error = result.error as { message?: string };
        throw new Error(error.message ?? "Authentication failed.");
    }

    const data = result.data;
    if (data && typeof data === "object" && "user" in data) {
        return data as T;
    }

    const error = data as { message?: string } | null;
    throw new Error(error?.message ?? "Authentication failed.");
}

export async function register(
    profile: UserProfileInput,
    password: string
) {
    const result = await neon.auth.signUp.email({
        name: `${profile.firstName} ${profile.lastName}`,
        email: profile.email,
        password
    });

    const data = unwrapAuthResult<{ user: AuthUser }>(result);
    await rememberProfile(data.user.id, profile);
    return data;
}

// Neon installs the email OTP client at runtime but omits it from the client type.
type OtpResult<T> = Promise<{ data: T | null; error?: { message?: string } | null }>;
const { emailOtp } = neon.auth as unknown as {
    emailOtp: {
        verifyEmail(input: { email: string; otp: string }): OtpResult<{ status: boolean }>;
        sendVerificationOtp(input: { email: string; type: "email-verification" }): OtpResult<{ success: boolean }>;
    };
};

export async function resendVerificationCode(email: string) {
    const { data, error } = await emailOtp.sendVerificationOtp({ email, type: "email-verification" });
    if (error || !data?.success) throw new Error(error?.message ?? "Could not resend your code.");
}

export async function verifyEmail(email: string, otp: string) {
    const { data, error } = await emailOtp.verifyEmail({ email, otp });
    if (error || !data?.status) throw new Error(error?.message ?? "Email verification failed.");
    await markVerified(email);
}

function needsVerification(error: unknown) {
    if (!error || typeof error !== "object") return false;
    if ("code" in error && (error.code === "email_not_confirmed" || error.code === "EMAIL_NOT_VERIFIED")) return true;
    return "message" in error && error.message === "Email not verified";
}

export async function login(email: string, password: string) {
    try {
        const result = await neon.auth.signIn.email({ email, password });
        if (needsVerification(result.error)) return null;
        const { user } = unwrapAuthResult<{ user: AuthUser }>(result);
        return user.emailVerified === false ? null : user;
    } catch (error) {
        if (needsVerification(error)) return null;
        throw error;
    }
}

export async function logout() {
    const { error } = await neon.auth.signOut();
    if (error) throw new Error(error.message ?? "Could not sign out.");
}

export async function getCurrentUser() {
    // OTP verification can leave a stale signed-out response in the session cache.
    const result = await neon.auth.getSession({ fetchOptions: { headers: { "X-Force-Fetch": "true" } } });
    if (result.error) throw new Error(result.error.message ?? "Could not check your session.");
    const data = result.data;

    if (data && typeof data === "object" && "user" in data) {
        return (data as { user: AuthUser }).user ?? null;
    }

    return null;
}

export async function getCurrentUserProfile() {
    const { data, error } = await neon
        .from("users")
        .select("id")
        .maybeSingle();

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

// The same check runs after verification, sign-in and app restart. Some
// verification responses don't establish a session until the next sign-in.
export async function resolveProfile(user: AuthUser) {
    const existing = await getCurrentUserProfile();
    if (existing) {
        await clearPendingProfile(user.id);
        return { ready: true } as const;
    }

    const draft = await getPendingProfile(user);
    if (!draft) return { ready: false, issue: "" } as const;
    const issue = await completeUserProfile(user.id, draft);
    return issue ? { ready: false, issue } as const : { ready: true } as const;
}

export async function completeUserProfile(userId: string, profile: UserProfileInput): Promise<ProfileIssue | null> {
    const { error } = await neon.from("users").insert({
        username: profile.username,
        phone: profile.phone,
        email: profile.email,
        first_name: profile.firstName,
        last_name: profile.lastName,
    });

    if (error) {
        if (error.code === "23505") {
            if (error.message.includes("users_username_unique")) return "username";
            if (error.message.includes("users_phone_unique")) return "phone";
            if (error.message.includes("users_email_unique")) return "email";
        }
        return "save";
    }

    await clearPendingProfile(userId);
    return null;
}
