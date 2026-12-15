# Bubble MVP setup

## Neon

Use the branch shared by `admin/.env.local` and `mobile/.env`. The migrations expect the existing `public.users`, `public.bubbles`, `public.bubble_members`, their original RLS policies, the `authenticated` role and `auth.uid()`.

1. In the Neon SQL Editor, use the role that owns the three public tables. It must be able to read `id` and `email` from `neon_auth."user"`. Check with `select id, email from neon_auth."user" limit 0;`.
2. Run [001_bubble_membership.sql](001_bubble_membership.sql), [002_bubble_qr.sql](002_bubble_qr.sql), and [003_bubble_membership_lookup.sql](003_bubble_membership_lookup.sql) in order. If the first two have already succeeded, run only 003 as the owner of `public.is_bubble_member`. It fixes private Bubble reads without granting access to the `auth` schema.
3. Open **Postgres database → Data API → Refresh schema cache** ([Neon instructions](https://neon.com/docs/data-api/get-started#refresh-schema-cache)). Keep `bubble_private` out of exposed schemas. Keep RLS enabled on the existing tables.
4. Use the public Auth and Data API endpoints in the apps. Never put a database password or owner connection string in either client.

## Run and verify

From `admin/`, run `npm ci` and `npm run dev`. From `mobile/`, run `npm ci` and `npx expo start`. Use a compatible Expo Go or rebuild an existing development client with Expo Camera included. Use the **Scan QR** button inside the app.

- Register and verify two accounts. Sign out and sign back in on both clients.
- As the owner, create a private Bubble in admin. Reload and confirm it appears under **Bubbles you own**. New owners are also members. Existing ownership and membership rows stay unchanged. To join an older Bubble you own, scan its code.
- Under **Manage members**, enter the other account's sign-in email. Both accounts need a completed profile. **Invite in the app** creates a pending invitation, with no outbound email. **Add immediately** skips acceptance.
- Refresh mobile with the second account. Decline one invitation, then accept another. Check the roster and edit the name, color, privacy and details in admin. Pull down to refresh mobile.
- Leave on mobile, scan the owner's current QR code, confirm and refresh. Repeated scans should keep a single membership. Remove the member in admin and verify the old code fails. Owners can leave from mobile and keep managing the Bubble in admin.

A QR code is a reusable invitation, including for a private Bubble. Share it only with intended members. Replacing it, changing privacy, removing a member in admin or deleting the Bubble invalidates existing copies. Voluntary departure keeps the code valid. A public Bubble remains joinable through the existing public membership policy.

## Local tests

Run `npm ci && npm test` from `backend/test/`. The tests run the migrations against disposable Postgres in memory with simulated identities. The fixture is only for local tests. Never run the fixture in Neon.
