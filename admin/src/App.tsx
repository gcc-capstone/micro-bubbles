import { useEffect, useState } from "react";
import "./App.css";
// import { createBubble, deleteBubble } from "./api/bubbles";
import { createBubble } from "./api/bubbles";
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
  const [profileSetupUser, setProfileSetupUser] = useState<AuthenticatedUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [bubbleName, setBubbleName] = useState("");
  const [selectedColor, setSelectedColor] = useState(bubbleColors[0]); // Default color = blue
  const [createdBubble, setCreatedBubble] = useState("");
  const [bubbleDetails, setBubbleDetails] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);

  const [isCreating, setIsCreating] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then(async (user) => {
        if (!active || !user) return;
        try {
          const profile = await getCurrentUserProfile();
          if (active) {
            if (profile) setCurrentUser(user);
            else setProfileSetupUser(user);
          }
        } catch {
          if (active) setProfileSetupUser(user);
        }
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
        initialUser={profileSetupUser ?? undefined}
        onAuthenticated={(user) => {
          setProfileSetupUser(null);
          setCurrentUser(user);
        }}
      />
    );
  }

  async function handleCreateBubble(
    event: React.SubmitEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (!currentUser) return;

    const trimmedName = bubbleName.trim();

    if (!trimmedName || isCreating) return; 

    setIsCreating(true);
    setCreatedBubble("");

    try {
      const result = await createBubble({
        name: trimmedName,
        details: bubbleDetails.trim() || null,
        isPrivate,
        color: selectedColor,
        // ownerId: currentUser.id,
        // user that is currently logged in
    });

      setCreatedBubble(result.name);

      // Reset form after successful creation
      setBubbleName("");
      setBubbleDetails("");
      setIsPrivate(false);
      setSelectedColor(bubbleColors[0])

      // Refresh dashboard
      setRefreshKey(previous => previous + 1);
      
    } catch (error) {
      console.error("Error creating Bubble:", error);
      alert("Could not create Bubble. Please try again.");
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
            onClick={async () => {
              await logout();
              setCurrentUser(null);
              setProfileSetupUser(null);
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
          <h2>Create a Bubble</h2>
          <p>
            Set up a new Bubble for users to join through their mobile app with the QR code.
          </p>
        </section>

        <section className="create-card">
          <div className="form-section">
            <h3>New Bubble</h3>
            <p className="card-description">
              Customize your Bubble before creating it.
            </p>

            <form onSubmit={handleCreateBubble}>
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
                  <p>Only invited members can join this Bubble.</p>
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

              {/* This prevents users from submitting the form repeatedly while waiting for the database. */}
              <button
                  className="create-button"
                  type="submit"
                  // Can't use the button if a request is currently processing or there is not a name
                  disabled={isCreating || !bubbleName.trim()}
              >
                  {isCreating ? "Creating Bubble..." : "Create Bubble"}
              </button>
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

        {createdBubble && (
          <div className="success-message">
            <h3>Bubble created successfully!</h3>
            <p>{createdBubble}</p>
          </div>
        )}

        <BubbleDashboard refreshKey={refreshKey}/>
      </main>

      <footer>Bubbles Admin Portal</footer>
    </div>
  );
}

export default App;
