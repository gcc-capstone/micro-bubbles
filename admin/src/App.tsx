import { useEffect, useState } from "react";
import "./App.css";
import { createBubble, updateBubble, type BubbleRow } from "./api/bubbles";
import BubbleDashboard from "./components/BubbleDashboard";
import AdminAuth from "./components/AdminAuth";
import {
  getCurrentUser,
  getCurrentUserProfile,
  logout,
  type AuthenticatedUser,
} from "./services/auth";

const bubbleColors = [
  "#3E8ED0", // Blue
  "#2F9AA6", // Teal
  "#3E9E70", // Green
  "#8C6BC8", // Purple
  "#D9822F", // Orange
  "#D9638A", // Pink
];

function App() {
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(null);
  const [setupUser, setSetupUser] = useState<AuthenticatedUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [bubbleName, setBubbleName] = useState("");
  const [selectedColor, setSelectedColor] = useState(bubbleColors[0]); // Default color = blue
  const [editing, setEditing] = useState<BubbleRow | null>(null);
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");
  const [bubbleDetails, setBubbleDetails] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);

  const [isCreating, setIsCreating] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then(async (user) => {
        if (!active || !user) return;
        const ready = user.emailVerified && await getCurrentUserProfile();
        if (!active) return;
        if (ready) setCurrentUser(user);
        else setSetupUser(user);
      })
      .catch(() => {
        if (active) setCurrentUser(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (checkingSession) {
    return <main className="auth-loading">Checking your session...</main>;
  }

  if (!currentUser) {
    return (
      <AdminAuth
        initialUser={setupUser ?? undefined}
        onAuthenticated={(user) => {
          setSetupUser(null);
          setCurrentUser(user);
        }}
      />
    );
  }

  function loadForm(bubble: BubbleRow | null) {
    setEditing(bubble);
    setBubbleName(bubble?.name ?? "");
    setBubbleDetails(bubble?.details ?? "");
    setSelectedColor(bubble?.color ?? bubbleColors[0]);
    setIsPrivate(bubble?.is_private ?? true);
    setNotice("");
    setFailure("");
  }

  async function handleSave(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = bubbleName.trim();
    if (!currentUser || !name || isCreating) return;
    setIsCreating(true);
    setNotice("");
    setFailure("");
    try {
      const input = { name, details: bubbleDetails.trim() || null, isPrivate, color: selectedColor };
      if (editing) await updateBubble(editing.bubble_id, input);
      else await createBubble(input);
      loadForm(null);
      setNotice(name + (editing ? " updated." : " created."));
      setRefreshKey(previous => previous + 1);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "Could not save Bubble.");
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <h1>
          bubbles<span>.</span>
        </h1>
        <div className="admin-header-actions">
          <span className="admin-label">ADMIN PORTAL</span>
          <span className="admin-user">{currentUser.name || currentUser.email}</span>
          <button
            className="sign-out-button"
            disabled={isCreating}
            onClick={async () => {
              try {
                await logout();
              } catch {
                window.alert("Could not sign out. Please try again.");
                return;
              }
              loadForm(null);
              setCurrentUser(null);
              setSetupUser(null);
            }}
            type="button"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="admin-content">
        <section className="welcome-section">
          <p className="eyebrow">ADMIN DASHBOARD</p>
          <h2>{editing ? "Edit Bubble" : "Create a Bubble"}</h2>
          <p>
            Set up a new Bubble for users to join through their mobile app with the QR code.
          </p>
        </section>

        <section className="create-card">
          <div className="form-section">
            <h3>{editing?.name ?? "New Bubble"}</h3>
            <p className="card-description">
              Choose a name, color and privacy setting.
            </p>

            <form onSubmit={handleSave}>
              <label htmlFor="bubbleName">Bubble name</label>
              <input
                id="bubbleName"
                type="text"
                placeholder="e.g. Cabin 14"
                value={bubbleName}
                onChange={(event) => setBubbleName(event.target.value)}
                required
              />

              <div className="form-field">
                <label htmlFor="bubble-details">Bubble Details</label>
                <textarea
                  id="bubble-details"
                  value={bubbleDetails}
                  onChange={(event) => setBubbleDetails(event.target.value)}
                  placeholder="Tell users a little about this Bubble..."
                  rows={3}
                />
                <span className="field-hint">Optional</span>
              </div>

              <label id="bubble-color-label">Bubble color</label>
              <div
                className="color-picker"
                role="group"
                aria-labelledby="bubble-color-label"
              >
                {bubbleColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`color-option ${
                      selectedColor === color ? "selected" : ""
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setSelectedColor(color)}
                    aria-label={`Choose ${color}`}
                    aria-pressed={selectedColor === color}
                  />
                ))}
              </div>

              <div className="privacy-setting">
                <div className="privacy-description">
                  <label htmlFor="bubble-private">Private Bubble</label>
                  <p>{editing && isPrivate !== editing.is_private
                    ? "Saving this privacy change will invalidate the current QR code."
                    : isPrivate ? "Members need an invitation, a shared QR code, or an owner to add them."
                      : "Any signed-in user can join a public Bubble."}</p>
                </div>

                <label className="toggle">
                  <input
                    id="bubble-private"
                    type="checkbox"
                    checked={isPrivate}
                    onChange={(event) => setIsPrivate(event.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              {failure && <p className="auth-message" role="alert">{failure}</p>}
              <button className="create-button" type="submit" disabled={isCreating || !bubbleName.trim()}>
                {isCreating ? "Saving…" : editing ? "Save changes" : "Create Bubble"}
              </button>
              {editing && (
                <button className="auth-link" type="button" disabled={isCreating} onClick={() => loadForm(null)}>
                  Cancel edit
                </button>
              )}
            </form>
          </div>

          <div className="preview-section">
            <p className="preview-label">YOUR BUBBLE</p>

            <div className="bubble-preview-area">
              <div className="bubble-float">
                <div className="bubble-sway">
                  <div
                    className="bubble-preview"
                    style={{
                      "--bubble-color": selectedColor,
                    } as React.CSSProperties}
                  >
                    <div className="bubble-rim" />
                    <div className="bubble-reflection" />
                    <div className="bubble-bounce" />
                    <div className="bubble-glint" />
                    <span className="bubble-preview-name">
                      {bubbleName.trim() || "Bubble Name"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {notice && <p className="auth-success" role="status">{notice}</p>}
        <BubbleDashboard
          refreshKey={refreshKey}
          ownerId={currentUser.id}
          onEdit={(bubble) => {
            if (isCreating) return;
            loadForm(bubble);
            document.getElementById("bubbleName")?.focus();
          }}
          onDeleted={(id) => {
            if (editing?.bubble_id === id) loadForm(null);
          }}
        />
      </main>

      <footer>Bubbles Admin Portal</footer>
    </div>
  );
}

export default App;
