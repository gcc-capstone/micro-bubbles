import { clearSession, neon } from '../lib/neon';

export async function register(name: string, email: string, password: string) {
  const { error } = await neon.auth.signUp.email({ name, email, password });
  if (error) throw new Error(error.message || 'Registration failed.');
}

export async function login(email: string, password: string) {
  const { error } = await neon.auth.signIn.email({ email, password });
  if (error) throw new Error(error.message || 'Login failed.');
}

export async function logout() {
  const { error } = await neon.auth.signOut();
  if (error) throw new Error(error.message || 'Logout failed.');
  await clearSession();
}

export async function getCurrentUser() {
  const { data, error } = await neon.auth.getSession();
  if (error) throw new Error(error.message || 'Could not check session.');
  if (!data?.user) await clearSession();
  return data?.user ?? null;
}
