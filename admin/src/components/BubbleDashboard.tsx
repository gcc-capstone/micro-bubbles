import { useEffect, useState } from "react";
import { getBubbles, deleteBubble, type BubbleRow } from "../api/bubbles";
import BubbleMembers from "./BubbleMembers";
import BubbleQR from "./BubbleQR";

type Props = {
  ownerId: string;
  refreshKey: number;
  onEdit: (bubble: BubbleRow) => void;
  onDeleted: (id: string) => void;
};

export default function BubbleDashboard({ ownerId, refreshKey, onEdit, onDeleted }: Props) {
  const [bubbles, setBubbles] = useState<BubbleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("name");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<BubbleRow | null>(null);
  const [qr, setQr] = useState<BubbleRow | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    getBubbles(ownerId)
      .then(rows => { if (active) setBubbles(rows); })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [ownerId, refreshKey, revision]);

  async function remove(bubble: BubbleRow) {
    if (!window.confirm("Delete " + bubble.name + " and all its memberships?")) return;
    setError("");
    try {
      await deleteBubble(bubble.bubble_id);
      onDeleted(bubble.bubble_id);
      setBubbles(rows => rows.filter(row => row.bubble_id !== bubble.bubble_id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete Bubble.");
    }
  }

  const sorted = [...bubbles].sort((a, b) => {
    const privacy = sortBy === "private" ? Number(b.is_private) - Number(a.is_private) : 0;
    return privacy || a.name.localeCompare(b.name);
  });

  return (
    <section className="bubble-dashboard">
      <h2>Bubbles you own</h2>
      <div className="dashboard-controls">
        <label htmlFor="bubble-sort">Sort by</label>
        <select id="bubble-sort" value={sortBy} onChange={event => setSortBy(event.target.value)}>
          <option value="name">Name (A–Z)</option>
          <option value="private">Private first</option>
        </select>
        <button className="auth-link" disabled={loading} onClick={() => {
          setError("");
          setLoading(true);
          setRevision(n => n + 1);
        }}>Refresh</button>
      </div>
      {error && <p className="auth-message" role="alert">{error}</p>}
      {loading ? <p>Loading Bubbles…</p> : !error && !sorted.length && <p>Create your first Bubble above.</p>}
      <div className="bubble-list">
        {sorted.map(bubble => (
          <article className="bubble-row" key={bubble.bubble_id} style={{ borderLeft: "6px solid " + bubble.color }}>
            <div>
              <h3>{bubble.name}</h3>
              <span>{bubble.is_private ? "Private" : "Public"}</span>
              {bubble.details && <p>{bubble.details}</p>}
              <div className="bubble-actions">
                <button onClick={() => onEdit(bubble)}>Edit</button>
                <button onClick={() => setSelected(bubble)}>Manage members</button>
                <button onClick={() => setQr(bubble)}>Show QR code</button>
                <button onClick={() => remove(bubble)}>Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {selected && <BubbleMembers bubble={selected} close={() => setSelected(null)} />}
      {qr && <BubbleQR bubble={qr} close={() => setQr(null)} />}
    </section>
  );
}
