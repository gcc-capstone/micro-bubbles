import { neon } from "../lib/neon";

export async function register(
    name: string,
    email: string,
    password: string
) {
    return await neon.auth.signUp.email({
        name,
        email,
        password
    });
}

export async function login(
    email: string,
    password: string
) {
    return await neon.auth.signIn.email({
        email,
        password
    });
}

export async function logout() {
    return await neon.auth.signOut();
}

export async function getCurrentUser() {
    const { data } = await neon.auth.getSession();

    return data?.user ?? null;
}