import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { neon } from "../lib/neon";
import type { BubbleRow } from "../api/bubbles";

async function getCode(id: string, replace: boolean) {
  const { data, error } = await neon.rpc("bubble_join_code", { p_bubble: id, p_replace: replace });
  if (error || typeof data !== "string") throw new Error(error?.message ?? "Could not load QR code.");
  return data;
}

export default function BubbleQR({ bubble, close }: { bubble: BubbleRow; close: () => void }) {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    getCode(bubble.bubble_id, false)
      .then(code => { if (active) setToken(code); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [bubble.bubble_id]);

  async function replace() {
    if (!window.confirm("Replace this code? All copies of the old code will stop working.")) return;
    setToken("");
    try {
      setToken(await getCode(bubble.bubble_id, true));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not replace code.");
    }
  }

  return (
    <div className="modal-overlay">
      <section className="modal qr-modal" role="dialog" aria-modal="true" aria-label="QR invitation">
        <button className="modal-close" aria-label="Close" onClick={close}>×</button>
        <h2>{bubble.name}</h2>
        <p>Open Bubbles and tap Scan QR to join.</p>
        {error ? <p role="alert" className="auth-message">{error}</p> : token ? (
          <>
            <div className="qr-container">
              <QRCodeSVG value={"bubbles:join:" + token} size={240} level="M" marginSize={4} />
            </div>
            <p>Anyone signed in with a copy of this code can join, even when this Bubble is private.</p>
            <button className="button-row-button" onClick={() => window.print()}>Print QR code</button>
            <button className="auth-link" onClick={replace}>Replace code</button>
          </>
        ) : <p role="status">Loading code…</p>}
      </section>
    </div>
  );
}
