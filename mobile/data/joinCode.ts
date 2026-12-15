// Never open arbitrary scanned URLs. The database verifies the invitation.
const format = /^bubbles:join:([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i;

export function parseJoinCode(value: string) {
  return format.exec(value)?.[1] ?? null;
}
