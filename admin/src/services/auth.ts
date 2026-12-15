import { neon } from "../lib/neon";

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
};

export type UserProfileInput = {
  username: string;
  phone: string;
  email: string;
  firstName: string;
  lastName: string;
};

let pendingProfile: UserProfileInput | null = null;

type AuthResult = {
  user: AuthenticatedUser;
};

function unwrapAuthResult(result: { data: unknown; error?: unknown }): AuthResult {
  if (result.error) {
    const error = result.error as { message?: string };
    throw new Error(error.message ?? "Authentication failed.");
  }

  const data = result.data;
  if (data && typeof data === "object" && "user" in data) {
    return data as AuthResult;
  }

  const error = data as { message?: string } | null;
  throw new Error(error?.message ?? "Authentication failed.");
}

export async function register(profile: UserProfileInput, password: string) {
  const result = await neon.auth.signUp.email({
    name: `${profile.firstName} ${profile.lastName}`,
    email: profile.email,
    password,
  });
  unwrapAuthResult(result);
  pendingProfile = profile;
}

export async function login(email: string, password: string) {
  const result = await neon.auth.signIn.email({ email, password });
  return unwrapAuthResult(result).user;
}

export async function getCurrentUser() {
  const result = await neon.auth.getSession();
  const data = result.data;

  if (data && typeof data === "object" && "user" in data) {
    return (data as { user: AuthenticatedUser }).user ?? null;
  }

  return null;
}

export async function getCurrentUserProfile() {
  const { data, error } = await neon.from("users").select("id").maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export function getPendingProfile() {
  return pendingProfile;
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
  pendingProfile = null;
}

export async function logout() {
  await neon.auth.signOut();
}
