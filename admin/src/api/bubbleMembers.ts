import { neon } from "../lib/neon";

export type RosterEntry = {
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  pending: boolean;
};

export async function getBubbleMembers(bubbleId: string): Promise<RosterEntry[]> {
  const { data, error } = await neon.rpc("bubble_roster", { p_bubble: bubbleId });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function addBubbleMember(bubbleId: string, email: string, invite: boolean) {
  const { error } = await neon.rpc("manage_bubble_email", {
    p_bubble: bubbleId,
    p_email: email.trim(),
    p_invite: invite,
  });
  if (error) throw new Error(error.message);
}

export async function removeBubbleMember(bubbleId: string, entry: RosterEntry) {
  const { error } = await neon.rpc("remove_bubble_user", {
    p_bubble: bubbleId,
    p_user: entry.user_id,
    p_pending: entry.pending,
  });
  if (error) throw new Error(error.message);
}
