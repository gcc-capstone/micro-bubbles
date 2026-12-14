export type Member = {
  userId: string; // unique, never changes; also the ID
  firstName: string;
  lastName: string;
  location: string | null;
};

// One Bubble, shaped like the API will send it.
// Match admin/src/models/Bubble.ts for names
export type Bubble = {
  bubbleId: string;
  name: string;
  members: Member[]; 
};

// Dummy data
const FAKE_BUBBLES: Bubble[] = [
  {
    bubbleId: 'family',
    name: 'Family',
    members: [
      { userId: 'u1', firstName: 'Ina', lastName: 'Tang', location: 'Home' },
      { userId: 'u2', firstName: 'Beru', lastName: 'Tang', location: 'Lincoln High' },
    ],
  },
  {
    bubbleId: 'soccer',
    name: 'Home Soccer',
    members: [
      { userId: 'u3', firstName: 'Karen', lastName: 'Ross', location: 'Davis Park' },
      { userId: 'u4', firstName: 'Sam', lastName: 'Ortiz', location: null },
    ],
  },
  { bubbleId: 'work', name: 'Work', members: [] },
  {
    bubbleId: 'ski',
    name: 'Ski Resort',
    members: [{ userId: 'u5', firstName: 'Mia', lastName: 'Chen', location: 'Mesa Rim' }],
  },
  {
    bubbleId: 'turing-choir',
    name: 'Turing Choir',
    members: [
      { userId: 'u6', firstName: 'Sydney', lastName: 'Goettel', location: 'Campus' },
      { userId: 'u7', firstName: 'Sam', lastName: 'Mayfield', location: 'Campus' },
      { userId: 'u8', firstName: 'Tim', lastName: 'Shin', location: 'Campus' },
      { userId: 'u1', firstName: 'Ina', lastName: 'Tang', location: 'Home' },
    ],
  },
];

/**
 * Get the Bubbles this user belongs to.
 * The only place in the app that knows where Bubbles come from.
 */
export async function getBubbles(): Promise<Bubble[]> {
  return FAKE_BUBBLES;
}