import { useState, type FormEvent } from "react";
import { login } from "../services/auth";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();

        try {
            const { error } = await login(email, password);

            if (error) {
                throw new Error(error.message);
            }

            setMessage("Successfully signed in!");
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Login failed."
            );
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h1>Sign in to Bubbles</h1>

            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
            />

            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
            />

            <button type="submit">Sign in</button>

            <p>{message}</p>
        </form>
    );
}