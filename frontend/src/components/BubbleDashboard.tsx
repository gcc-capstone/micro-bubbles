import { useEffect, useState } from "react";
import { getBubbles, deleteBubble } from "../api/bubbles";

type BubbleRecord = {
    bubbleId: string;
    name: string;
    details: string | null;
    isPrivate: boolean;
};

function BubbleDashboard() {
    const [bubbles, setBubbles] = useState<BubbleRecord[]>([]);
    const [sortBy, setSortBy] = useState("name");
    const [errorMessage, setErrorMessage] = useState("");

    // Retrieve Bubbles when the dashboard loads
    useEffect(() => {
        loadBubbles();
    }, []);

    async function loadBubbles() {
        try {
            const data = await getBubbles();
            setBubbles(data);
        } catch (error) {
            setErrorMessage("Could not load Bubbles.");
            console.error(error);
        }
    }

    // Delete a Bubble
    async function handleDeleteBubble(bubbleId: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this Bubble?"
        );

        if (!confirmed) return;

        try {
            await deleteBubble(bubbleId);

            setBubbles((currentBubbles) =>
                currentBubbles.filter(
                    (bubble) => bubble.bubbleId !== bubbleId
                )
            );
        } catch (error) {
            setErrorMessage("Could not delete Bubble.");
            console.error(error);
        }
    }

    // Sort Bubbles
    const sortedBubbles = [...bubbles].sort((a, b) => {
        if (sortBy === "name") {
            return a.name.localeCompare(b.name);
        }

        if (sortBy === "private") {
            return Number(b.isPrivate) - Number(a.isPrivate);
        }

        return 0;
    });

    return (
        <section className="bubble-dashboard">
            <h2>All Bubbles</h2>

            <div className="dashboard-controls">
                <label htmlFor="bubble-sort">Sort by:</label>

                <select
                    id="bubble-sort"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                >
                    <option value="name">Name (A–Z)</option>
                    <option value="private">Private first</option>
                </select>
            </div>

            {errorMessage && <p>{errorMessage}</p>}

            <p>{bubbles.length} Bubbles</p>

            <div className="bubble-list">
                {sortedBubbles.map((bubble) => (
                    <div className="bubble-row" key={bubble.bubbleId}>
                        <div>
                            <h3>{bubble.name}</h3>
                            <p>{bubble.details || "No details provided"}</p>
                            <span>
                                {bubble.isPrivate ? "Private" : "Public"}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                handleDeleteBubble(bubble.bubbleId)
                            }
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default BubbleDashboard;