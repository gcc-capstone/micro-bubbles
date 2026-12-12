// One Bubble, shaped like the API will send it.
// Match admin/src/models/Bubble.ts for names
export type Bubble = {
  bubbleId: string;
  name: string;
};

// Dummy data
const FAKE_BUBBLES: Bubble[] = [
  { bubbleId: 'family', name: 'Family' },
  { bubbleId: 'soccer', name: 'Home Soccer' },
  { bubbleId: 'work', name: 'Work' },
  { bubbleId: 'climbing', name: 'Climbing' },
  { bubbleId: 'turing-choir', name: 'Turing Choir' },
];

/**
 * Get the Bubbles this user belongs to.
 * The only place in the app that knows where Bubbles come from.
 */
export async function getBubbles(): Promise<Bubble[]> {
  return FAKE_BUBBLES;
}