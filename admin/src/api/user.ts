import { User } from "../models/User";
import { neon } from "../lib/neon";

export type UserRow = {
    id: string;
    username: string;
    phone: string;
    email: string;
    first_name: string;
    last_name: string;
    instagram: string | null;
    strava: string | null;
    snapchat: string | null;
    biography: string | null;
};

export function mapUser(row: UserRow): User {
    return new User(
        row.id,
        row.first_name,
        row.last_name,
        row.username,
        row.email,
        row.phone,
        row.biography,
        row.instagram,
        row.strava,
        row.snapchat
    );
}

export async function getUserByEmail(
    email: string
): Promise<User | null> {
    const { data, error } = await neon
        .from("users")
        .select("*")
        .eq("email", email.trim())
        .maybeSingle();

    if (error) {
        throw new Error(error.message);
    }

    if (!data) {
        return null;
    }

    return mapUser(data);
}