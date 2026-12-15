import { neon } from "../src/lib/neon";

export type Bubble = {
  bubble_id: string;
  name: string;
  details: string | null;
  color: string;
  is_private: boolean;
  is_owner: boolean;
  pending: boolean;
  members: { user_id: string; first_name: string; last_name: string }[];
};

export async function getBubbles(): Promise<Bubble[]> {
  const { data, error } = await neon.rpc("my_bubbles");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function joinBubble(token: string): Promise<string> {
  const { data, error } = await neon.rpc("join_bubble_code", { p_token: token });
  if (error || typeof data !== "string") throw new Error(error?.message ?? "Could not join this Bubble.");
  return data;
}

export async function respondToInvite(bubbleId: string, accept: boolean) {
  const { error } = await neon.rpc("respond_bubble_invite", {
    p_bubble: bubbleId,
    p_accept: accept,
  });
  if (error) throw new Error(error.message);
}

export async function leaveBubble(bubbleId: string, userId: string) {
  const { error } = await neon.from("bubble_members").delete()
    .eq("bubble_id", bubbleId).eq("user_id", userId);
  if (error) throw new Error(error.message);
}
