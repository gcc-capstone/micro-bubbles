const API_URL = import.meta.env.VITE_API_BASE_URL;
import { getNeonClient } from "../lib/neon";

export type CreateBubbleData = {
    name: string;
    details: string | null;
    isPrivate: boolean;
    color: string;
};

// POST: Create a Bubble
export async function createBubble(bubbleData: CreateBubbleData) {
    const neon = getNeonClient();

    const { data, error } = await neon
        .from("bubbles")
        .insert({
            name: bubbleData.name,
            details: bubbleData.details,
            is_private: bubbleData.isPrivate,
            color: bubbleData.color,
        })
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

// DELETE: Delete a Bubble
export async function deleteBubble(bubbleId: string) {
    const neon = getNeonClient();

    const { data, error } = await neon
        .from("bubbles")
        .delete()
        .eq("id", bubbleId)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

// GET: Retrieve all accessible Bubbles
export async function getBubbles() {
    const neon = getNeonClient();

    const { data, error } = await neon
        .from("bubbles")
        .select("*");

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

// GET: Retrieve a specific Bubble
export async function getBubble(bubbleId: string) {
    const neon = getNeonClient();

    const { data, error } = await neon
        .from("bubbles")
        .select("*")
        .eq("id", bubbleId)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

// PATCH: Update a Bubble
export async function updateBubble(
    bubbleId: string,
    bubbleData: Partial<CreateBubbleData>
) {
    const neon = getNeonClient();

    const { data, error } = await neon
        .from("bubbles")
        .update({
            name: bubbleData.name,
            details: bubbleData.details,
            is_private: bubbleData.isPrivate,
            color: bubbleData.color,
        })
        .eq("id", bubbleId)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
}