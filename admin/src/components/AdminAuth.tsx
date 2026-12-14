import { useState, type FormEvent } from "react";
import {
  completeUserProfile,
  getCurrentUserProfile,
  getPendingProfile,
  login,
  register,
  type AuthenticatedUser,
  type UserProfileInput,
} from "../services/auth";

type AdminAuthProps = {
  onAuthenticated: (user: AuthenticatedUser) => void;
  initialUser?: AuthenticatedUser;
};

export default function AdminAuth({ onAuthenticated, initialUser }: AdminAuthProps) {
  const [mode, setMode] = useState<"login" | "register" | "profile">(initialUser ? "profile" : "login");
  const [authUser, setAuthUser] = useState<AuthenticatedUser | null>(initialUser ?? null);
  const [firstName, setFirstName] = useState(initialUser?.name.split(" ")[0] ?? "");
  const [lastName, setLastName] = useState(initialUser?.name.split(" ").slice(1).join(" ") ?? "");
  const [username, setUsername] = useState(getPendingProfile()?.username ?? "");
  const [phone, setPhone] = useState(getPendingProfile()?.phone ?? "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);
    setLoading(true);

    try {
      if (mode === "register") {
        const profile: UserProfileInput = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          username: username.trim(),
          phone: phone.trim(),
          email: email.trim(),
        };
        await register(profile, password);
        setMode("login");
        setPassword("");
        setSuccess(true);
        setMessage("Account created. Verify your email if required, then sign in to finish your profile.");
        return;
      }

      if (mode === "profile") {
        if (!authUser) throw new Error("Sign in again to finish your profile.");
        await completeUserProfile({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          username: username.trim(),
          phone: phone.trim(),
          email: authUser.email,
        });
        onAuthenticated(authUser);
        return;
      }

      const user = await login(email.trim(), password);
      setAuthUser(user);
      let profile = null;
      try {
        profile = await getCurrentUserProfile();
      } catch {
        // Continue to profile completion; the insert will show a policy error if needed.
      }
      if (profile) {
        onAuthenticated(user);
        return;
      }

      const pending = getPendingProfile();
      if (pending) {
        await completeUserProfile(pending);
        onAuthenticated(user);
        return;
      }

      setFirstName(user.name.split(" ")[0] ?? "");
      setLastName(user.name.split(" ").slice(1).join(" "));
      setUsername("");
      setPhone("");
      setMode("profile");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <header className="admin-header auth-header">
        <h1>bubbles<span>.</span></h1>
        <span className="admin-label">ADMIN PORTAL</span>
      </header>

      <section className="auth-card" aria-labelledby="auth-title">
        <p className="eyebrow">BUBBLES ADMIN</p>
        <h2 id="auth-title">
          {mode === "login" ? "Welcome back" : mode === "register" ? "Create an account" : "Finish your profile"}
        </h2>
        <p className="auth-description">
          {mode === "login"
            ? "Sign in to manage your Bubbles."
            : mode === "register"
              ? "Create an account to continue to the admin portal."
              : "Add the details needed for your Bubbles account."}
        </p>

        <form onSubmit={handleSubmit}>
          {(mode === "register" || mode === "profile") && (
            <>
              <label htmlFor="admin-first-name">First name</label>
              <input
                autoComplete="given-name"
                id="admin-first-name"
                onChange={(event) => setFirstName(event.target.value)}
                required
                value={firstName}
              />

              <label htmlFor="admin-last-name">Last name</label>
              <input
                autoComplete="family-name"
                id="admin-last-name"
                onChange={(event) => setLastName(event.target.value)}
                required
                value={lastName}
              />

              <label htmlFor="admin-username">Username</label>
              <input
                autoComplete="username"
                id="admin-username"
                maxLength={30}
                onChange={(event) => setUsername(event.target.value)}
                required
                value={username}
              />

              <label htmlFor="admin-phone">Phone</label>
              <input
                autoComplete="tel"
                id="admin-phone"
                maxLength={16}
                onChange={(event) => setPhone(event.target.value)}
                required
                type="tel"
                value={phone}
              />
            </>
          )}

          {mode === "profile" ? (
            <p className="auth-profile-email">{authUser?.email}</p>
          ) : (
            <>
              <label htmlFor="admin-email">Email</label>
              <input
                autoComplete="email"
                id="admin-email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </>
          )}

          {mode !== "profile" && (
            <>
              <label htmlFor="admin-password">Password</label>
              <input
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                id="admin-password"
                minLength={mode === "register" ? 8 : undefined}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </>
          )}

          {!!message && <p className={success ? "auth-message auth-success" : "auth-message"} role="alert">{message}</p>}

          <button className="create-button auth-submit" disabled={loading} type="submit">
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : mode === "register"
                  ? "Create account"
                  : "Save profile"}
          </button>
        </form>

        {mode !== "profile" && (
          <p className="auth-switch">
            {mode === "login" ? "Need an account?" : "Already registered?"}{" "}
            <button
              className="auth-link"
              onClick={() => {
                setMessage("");
                setSuccess(false);
                setMode(mode === "login" ? "register" : "login");
              }}
              type="button"
            >
              {mode === "login" ? "Create one" : "Sign in"}
            </button>
          </p>
        )}
      </section>
    </main>
  );
}
