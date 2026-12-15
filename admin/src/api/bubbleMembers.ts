import { neon } from "../lib/neon";

export type BubbleMemberRow = {
    bubble_id: string;
    user_id: string;
};

export async function addBubbleMember(
    bubbleId: string,
    userId: string
): Promise<BubbleMemberRow> {
    const { data, error } = await neon
        .from("bubble_members")
        .insert({
            bubble_id: bubbleId,
            user_id: userId,
        })
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    if (!data) {
        throw new Error("Could not add member");
    }

    return data;
}

export async function removeBubbleMember(
    bubbleId: string,
    userId: string
): Promise<BubbleMemberRow> {
    const { data, error } = await neon
        .from("bubble_members")
        .delete()
        .eq("bubble_id", bubbleId)
        .eq("user_id", userId)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    if (!data) {
        throw new Error("Could not remove member");
    }

    return data;
}

export async function getBubbleMembers(
    bubbleId: string
): Promise<BubbleMemberRow[]> {
    const { data, error } = await neon
        .from("bubble_members")
        .select("*")
        .eq("bubble_id", bubbleId);

    if (error) {
        throw new Error(error.message);
    }

    return data ?? [];
}
