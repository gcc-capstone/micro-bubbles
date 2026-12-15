import { useEffect, useState } from "react";
import { addBubbleMember, getBubbleMembers, removeBubbleMember, type RosterEntry } from "../api/bubbleMembers";
import type { BubbleRow } from "../api/bubbles";

export default function BubbleMembers({ bubble, close }: { bubble: BubbleRow; close: () => void }) {
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [email, setEmail] = useState("");
  const [invite, setInvite] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getBubbleMembers(bubble.bubble_id)
      .then(rows => { if (active) setRoster(rows); })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [bubble.bubble_id, revision]);

  function refresh() {
    setError("");
    setLoading(true);
    setRevision(n => n + 1);
  }

  async function change(action: () => Promise<void>, message: string) {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await action();
      setNotice(message);
      setEmail("");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update membership.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-overlay">
      <section className="modal" role="dialog" aria-modal="true" aria-label="Manage members">
        <button className="modal-close" aria-label="Close" onClick={close}>×</button>
        <h2>{bubble.name}</h2>
        <form onSubmit={event => {
          event.preventDefault();
          void change(() => addBubbleMember(bubble.bubble_id, email, invite),
            invite ? "Invitation sent to the app." : "Member added.");
        }}>
          <label htmlFor="member-email">Account email</label>
          <input type="email" id="member-email" autoFocus required value={email}
            onChange={event => setEmail(event.target.value)} />
          <select aria-label="Membership action" value={invite ? "invite" : "add"}
            onChange={event => setInvite(event.target.value === "invite")}>
            <option value="invite">Invite in the app</option>
            <option value="add">Add immediately</option>
          </select>
          <button className="button-row-button" disabled={busy || !email.trim()}>
            {invite ? "Send invitation" : "Add member"}
          </button>
        </form>
        {error && <p className="auth-message" role="alert">{error}</p>}
        {notice && <p className="auth-success" role="status">{notice}</p>}
        <div className="member-row">
          <h3>Members and invitations</h3>
          <button className="auth-link" disabled={busy || loading} onClick={refresh}>Refresh</button>
        </div>
        {loading ? <p>Loading…</p> : roster.map(entry => (
          <div className="member-row" key={entry.user_id}>
            <div>
              <strong>{entry.first_name} {entry.last_name}</strong>
              <p>{entry.email}</p>
              {entry.pending && <small>Pending invitation</small>}
            </div>
            {entry.user_id === bubble.owner_id && !entry.pending ? <span>Owner</span> : (
              <button className="auth-link" disabled={busy} onClick={() => {
                if (!window.confirm(entry.pending ? "Cancel invitation for " + entry.email + "?"
                  : "Remove " + entry.email + "? The current QR code will also stop working.")) return;
                void change(() => removeBubbleMember(bubble.bubble_id, entry),
                  entry.pending ? "Invitation canceled." : "Member removed.");
              }}>{entry.pending ? "Cancel" : "Remove"}</button>
            )}
          </div>
        ))}
        {!loading && !error && !roster.length && <p>No members yet.</p>}
      </section>
    </div>
  );
}
