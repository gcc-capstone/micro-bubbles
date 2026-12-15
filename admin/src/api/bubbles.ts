import { neon } from "../lib/neon";

export type CreateBubbleData = { // information frontend sends to the db
    name: string;
    details: string | null;
    isPrivate: boolean;
    color: string;
};

export type BubbleRow = { // information the db returns
    bubble_id: string;
    owner_id: string;
    name: string;
    details: string | null;
    is_private: boolean;
    color: string;
};

// POST: Create a Bubble
export async function createBubble(bubbleData: CreateBubbleData): Promise<BubbleRow> {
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

    if (!data) {
        throw new Error("Could not create Bubble");
    }

    return data;
}

// DELETE: Delete a Bubble
export async function deleteBubble(bubbleId: string): Promise<BubbleRow> {
    const { data, error } = await neon
        .from("bubbles")
        .delete()
        .eq("bubble_id", bubbleId) // to match Neon's snake_case
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    if (!data) {
        throw new Error("Could not delete Bubble");
    }

    return data; // Possibly persist in the future with a variable or log file 
}

// GET: Retrieve all accessible Bubbles
export async function getBubbles(): Promise<BubbleRow[]> {
    const { data, error } = await neon
        .from("bubbles")
        .select("*");

    if (error) {
        throw new Error(error.message);
    }

    return data ?? [];
}

// GET: Retrieve a specific Bubble
export async function getBubble(bubbleId: string): Promise<BubbleRow> {
    const { data, error } = await neon
        .from("bubbles")
        .select("*")
        .eq("bubble_id", bubbleId)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    if (!data) {
        throw new Error("Bubble not found");
    }

    return data;
}

// PATCH: Update a Bubble
export async function updateBubble(
    bubbleId: string,
    bubbleData: Partial<CreateBubbleData>
): Promise<BubbleRow> {
    const updates: Partial<Omit<BubbleRow, "bubble_id" | "owner_id">> = {}; // Exclude the ids from the partial

    if (bubbleData.name !== undefined) {
        updates.name = bubbleData.name;
    }

    if (bubbleData.details !== undefined) {
        updates.details = bubbleData.details;
    }

    if (bubbleData.isPrivate !== undefined) {
        updates.is_private = bubbleData.isPrivate;
    }

    if (bubbleData.color !== undefined) {
        updates.color = bubbleData.color;
    }

    if (Object.keys(updates).length === 0) {
        throw new Error("No Bubble updates provided");
    }

    const { data, error } = await neon
        .from("bubbles")
        .update(updates)
        .eq("bubble_id", bubbleId)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    if (!data) {
        throw new Error("Could not update Bubble");
    }

    return data;
}