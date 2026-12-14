const API_URL = import.meta.env.VITE_API_BASE_URL;
import { neon } from "../lib/neon";

// POST: Create a Bubble
export async function createBubble(bubbleData: {
    name: string;
    details: string | null;
    isPrivate: boolean;
    ownerId: string;
    color: string;
}) {
    const response = await fetch(`${API_URL}/api/bubbles`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(bubbleData),
    });

    if (!response.ok) {
        throw new Error("Failed to create Bubble");
    }

    return response.json();
}

// DELETE: Delete a Bubble
export async function deleteBubble(bubbleId: string) {
    const response = await fetch(`${API_URL}/api/bubbles/${bubbleId}`, {
        method: "DELETE",
    });

    if (!response.ok) {
        throw new Error("Failed to delete Bubble");
    }

    return response.json();
}

// GET: Retrieve all Bubbles
export async function getBubbles() {
    const { data, error } = await neon
        .from("bubbles")
        .select("*");

    if (error) {
        throw error;
    }

    return data;
}