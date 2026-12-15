import { neon } from "../lib/neon";

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
};

export type UserProfileInput = {
  username: string;
  phone: string;
  email: string;
  firstName: string;
  lastName: string;
};

// Neon installs Better Auth's email OTP plugin but omits it from the client type.
type OtpResult<T> = Promise<{
  data: T | null;
  error: { message?: string } | null;
}>;
type EmailOtpClient = {
  emailOtp: {
    verifyEmail(input: { email: string; otp: string }): OtpResult<{ status: boolean }>;
    sendVerificationOtp(input: {
      email: string;
      type: "email-verification";
    }): OtpResult<{ success: boolean }>;
  };
};
const { emailOtp } = neon.auth as unknown as EmailOtpClient;

export async function register(profile: UserProfileInput, password: string) {
  const { data, error } = await neon.auth.signUp.email({
    name: `${profile.firstName} ${profile.lastName}`,
    email: profile.email,
    password,
  });
  if (error || !data?.user) throw new Error(error?.message || "Registration failed.");
  return data.user;
}

// Neon throws a normalized error for HTTP failures. Better Auth can also
// return the original error in the sign-in result.
function needsVerification(error: unknown) {
  if (!error || typeof error !== "object") return false;
  if ("code" in error && (error.code === "email_not_confirmed" || error.code === "EMAIL_NOT_VERIFIED")) {
    return true;
  }
  return "message" in error && error.message === "Email not verified";
}

export async function login(email: string, password: string) {
  try {
    const { data, error } = await neon.auth.signIn.email({ email, password });
    if (needsVerification(error)) return null;
    if (error || !data?.user) throw new Error(error?.message || "Sign-in failed.");
    return data.user;
  } catch (error) {
    if (needsVerification(error)) return null;
    throw error;
  }
}

export async function verifyEmail(email: string, otp: string) {
  const { data, error } = await emailOtp.verifyEmail({ email, otp });
  if (error || !data?.status) {
    throw new Error(error?.message || "Could not verify your email. Check the code and try again.");
  }
}

export async function resendVerificationCode(email: string) {
  const { data, error } = await emailOtp.sendVerificationOtp({
    email,
    type: "email-verification",
  });
  if (error || !data?.success) {
    throw new Error(error?.message || "Could not send a new code. Please try again.");
  }
}

export async function getCurrentUser({ fresh = false } = {}) {
  // The OTP endpoint doesn't invalidate Neon's in-memory session cache.
  const { data, error } = await neon.auth.getSession(
    fresh ? { fetchOptions: { headers: { "X-Force-Fetch": "true" } } } : undefined,
  );
  if (error) throw new Error(error.message || "Could not check your session.");
  return data?.user ?? null;
}

export async function getCurrentUserProfile() {
  const { data, error } = await neon.from("users").select("id").maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function completeUserProfile(profile: UserProfileInput) {
  const { error } = await neon.from("users").insert({
    username: profile.username,
    phone: profile.phone,
    email: profile.email,
    first_name: profile.firstName,
    last_name: profile.lastName,
  });

  if (error) throw new Error(error.message);
}

export async function logout() {
  const { error } = await neon.auth.signOut();
  if (error) throw new Error(error.message || "Could not sign out.");
}
