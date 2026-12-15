import { useState, type FormEvent } from "react";
import {
  completeUserProfile,
  getCurrentUser,
  getCurrentUserProfile,
  login,
  register,
  resendVerificationCode,
  verifyEmail,
  type AuthenticatedUser,
  type UserProfileInput,
} from "../services/auth";

type AdminAuthProps = {
  onAuthenticated: (user: AuthenticatedUser) => void;
  initialUser?: AuthenticatedUser;
};

type Mode = "login" | "register" | "verify" | "profile";

export default function AdminAuth({ onAuthenticated, initialUser }: AdminAuthProps) {
  const [mode, setMode] = useState<Mode>(
    !initialUser ? "login" : initialUser.emailVerified ? "profile" : "verify",
  );
  const [authUser, setAuthUser] = useState<AuthenticatedUser | null>(initialUser ?? null);
  const [pending, setPending] = useState<{ userId: string; profile: UserProfileInput } | null>(null);
  const [firstName, setFirstName] = useState(initialUser?.name.split(" ")[0] ?? "");
  const [lastName, setLastName] = useState(initialUser?.name.split(" ").slice(1).join(" ") ?? "");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(initialUser?.email ?? "");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState<"submit" | "resend" | "finishing" | null>(null);
  const loading = busy !== null;

  const screen = {
    login: {
      title: "Welcome back",
      description: "Sign in to manage your Bubbles.",
      submit: "Sign in",
    },
    register: {
      title: "Create an account",
      description: "Create an account to continue to the admin portal.",
      submit: "Create account",
    },
    verify: {
      title: "Verify your email",
      description: `Enter the verification code sent to ${email}. If it hasn't arrived, request a new code.`,
      submit: "Verify email",
    },
    profile: {
      title: "Finish your profile",
      description: "Add the details needed for your Bubbles account.",
      submit: "Save profile",
    },
  }[mode];

  function switchMode(next: Mode) {
    setMode(next);
    setPassword("");
    setCode("");
    setMessage("");
    setSuccess(false);
  }

  async function finishSignIn(user: AuthenticatedUser) {
    if (await getCurrentUserProfile()) {
      onAuthenticated(user);
      return;
    }

    // Keep the form editable if saving the registration details fails.
    const draft = pending?.userId === user.id ? pending.profile : null;
    setAuthUser(user);
    setFirstName(draft?.firstName ?? user.name.split(" ")[0]);
    setLastName(draft?.lastName ?? user.name.split(" ").slice(1).join(" "));
    setUsername(draft?.username ?? "");
    setPhone(draft?.phone ?? "");
    switchMode("profile");
    if (draft) {
      await completeUserProfile({ ...draft, email: user.email });
      onAuthenticated(user);
    }
  }

  async function handleResend() {
    setBusy("resend");
    setMessage("");
    setSuccess(false);
    try {
      await resendVerificationCode(email);
      setCode("");
      setSuccess(true);
      setMessage("A new code was sent. Use the most recent email.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not send a new code.");
    } finally {
      setBusy(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);
    setBusy("submit");

    try {
      if (mode === "register") {
        const profile: UserProfileInput = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          username: username.trim(),
          phone: phone.trim(),
          email: email.trim(),
        };
        const user = await register(profile, password);
        setPending({ userId: user.id, profile });
        setEmail(profile.email);
        switchMode(user.emailVerified ? "login" : "verify");
        return;
      }

      if (mode === "verify") {
        await verifyEmail(email, code.trim());
        setBusy("finishing");
        // Once a code has been accepted, it cannot be used again. Neon may
        // require a fresh password sign-in before issuing a session.
        switchMode("login");
        const user = await getCurrentUser({ fresh: true });
        if (!user?.emailVerified || user.email.toLowerCase() !== email.toLowerCase()) {
          setSuccess(true);
          setMessage("Email verified. Sign in to continue.");
          return;
        }
        await finishSignIn(user);
        return;
      }

      if (mode === "profile") {
        if (!authUser?.emailVerified) throw new Error("Verify your email to finish your profile.");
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
      if (!user?.emailVerified) {
        setEmail(email.trim());
        switchMode("verify");
        return;
      }
      setBusy("finishing");
      await finishSignIn(user);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed.");
    } finally {
      setBusy(null);
    }
  }

  if (busy === "finishing") {
    return <main className="auth-loading" role="status">Finishing sign-in…</main>;
  }

  return (
    <main className="auth-page">
      <header className="admin-header auth-header">
        <h1>bubbles<span>.</span></h1>
        <span className="admin-label">ADMIN PORTAL</span>
      </header>

      <section className="auth-card" aria-labelledby="auth-title">
        <p className="eyebrow">BUBBLES ADMIN</p>
        <h2 id="auth-title">{screen.title}</h2>
        <p className="auth-description">{screen.description}</p>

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
          ) : mode === "verify" ? (
            <>
              <label htmlFor="admin-code">Verification code</label>
              <input
                autoComplete="one-time-code"
                autoFocus
                id="admin-code"
                inputMode="numeric"
                onChange={(event) => setCode(event.target.value)}
                pattern="[0-9]+"
                required
                type="text"
                value={code}
              />
            </>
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
            {busy === "submit" ? "Please wait..." : screen.submit}
          </button>
        </form>

        {mode === "verify" && (
          <p className="auth-switch">
            <button className="auth-link" disabled={loading} onClick={handleResend} type="button">
              {busy === "resend" ? "Sending..." : "Resend code"}
            </button>
          </p>
        )}

        {mode !== "profile" && (
          <p className="auth-switch">
            {mode === "login" && "Need an account? "}
            {mode === "register" && "Already registered? "}
            <button
              className="auth-link"
              disabled={loading}
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
              type="button"
            >
              {mode === "login" ? "Create one" : mode === "verify" ? "Back to sign in" : "Sign in"}
            </button>
          </p>
        )}
      </section>
    </main>
  );
}
