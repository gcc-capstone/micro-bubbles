import { useState, type FormEvent } from "react";
import { register } from "../services/auth";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setLoading(true);

        try {
            const { error } = await register(
                name,
                email,
                password
            );

            if (error) {
                throw new Error(error.message);
            }

            setMessage(
                "Account created. Check your email if verification is required."
            );
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Registration failed."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h1>Create an account</h1>

            <input
                type="text"
                placeholder="Full name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
            />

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
                minLength={8}
                required
            />

            <button type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Register"}
            </button>

            <p>{message}</p>
        </form>
    );
}