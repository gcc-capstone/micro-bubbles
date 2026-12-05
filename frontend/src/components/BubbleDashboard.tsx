// import { useEffect, useState } from "react";
// import { getBubbles, deleteBubble } from "../api/bubbles";
import { useState } from "react";
import { User } from "../models/User";
import { Bubble } from "../models/Bubble";
import { QRCodeSVG } from "qrcode.react";

const demoUsers: User[] = [
    new User(
        "user1", "Maya", "Chen", "mayac",
        "maya@email.com", "555-0101"
    ),
    new User(
        "user2", "James", "Smith", "jamess",
        "james@email.com", "555-0102"
    ),
    new User(
        "user3", "Olivia", "Brown", "oliviab",
        "olivia@email.com", "555-0103"
    ),
    new User(
        "user4", "Noah", "Wilson", "noahw",
        "noah@email.com", "555-0104"
    ),
];

const demoBubbles: BubbleRecord[] = [
    {
        bubbleId: "bubble1",
        name: "Family",
        details: "A private space for family.",
        isPrivate: true,
    },
    {
        bubbleId: "bubble2",
        name: "University Friends",
        details: "A place to stay connected with friends.",
        isPrivate: false,
    },
    {
        bubbleId: "bubble3",
        name: "Weekend Plans",
        details: "Planning activities and outings.",
        isPrivate: false,
    },
];

type BubbleRecord = {
    bubbleId: string;
    name: string;
    details: string | null;
    isPrivate: boolean;
};

function BubbleDashboard() {
    const [bubbles, setBubbles] = useState<BubbleRecord[]>(demoBubbles);
    const [sortBy, setSortBy] = useState("name");
    const [errorMessage, setErrorMessage] = useState("");
    const [showQR, setShowQR] = useState<BubbleRecord | null>(null);

    // Member management state
    const [selectedBubble, setSelectedBubble] = useState<BubbleRecord | null>(null);    
    const [memberEmail, setMemberEmail] = useState("");

    // Temporary member storage
    const [bubbleMembers, setBubbleMembers] = useState<
        Record<string, User[]>
    >({});

    // Uncomment when we stop using dummy bubbles/users
    // useEffect(() => {
    //     loadBubbles();
    // }, []);

    // async function loadBubbles() {
    //     try {
    //         const data = await getBubbles();
    //         setBubbles(data);
    //     } catch (error) {
    //         setErrorMessage("Could not load Bubbles.");
    //         console.error(error);
    //     }
    // }

    // async function handleDeleteBubble(bubbleId: string) {
    //     const confirmed = window.confirm(
    //         "Are you sure you want to delete this Bubble?"
    //     );

    //     if (!confirmed) return;

    //     try {
    //         await deleteBubble(bubbleId);

    //         setBubbles((currentBubbles) =>
    //             currentBubbles.filter(
    //                 (bubble) => bubble.bubbleId !== bubbleId
    //             )
    //         );
    //     } catch (error) {
    //         setErrorMessage("Could not delete Bubble.");
    //         console.error(error);
    //     }
    // }

    function handleDeleteBubble(bubbleId: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this Bubble?"
        );

        if (!confirmed) return;

        setBubbles((currentBubbles) =>
            currentBubbles.filter(
                (bubble) => bubble.bubbleId !== bubbleId
            )
        );
    }

    // Add a member to a Bubble
    function handleAddMember(bubble: BubbleRecord) {
        const user = demoUsers.find(
            (user) =>
                user.email.toLowerCase() ===
                memberEmail.trim().toLowerCase()
        );

        if (!user) {
            setErrorMessage("User not found. Try another email.");
            return;
        }

        const currentMembers = bubbleMembers[bubble.bubbleId] || [];

        // Use your existing Bubble class method
        const bubbleModel = new Bubble(
            bubble.bubbleId,
            bubble.name,
            "demo-admin",
            bubble.isPrivate,
            bubble.details,
            [...currentMembers]
        );

        const alreadyMember = bubbleModel.members.some(
            (member) => member.userId === user.userId
        );

        if (alreadyMember) {
            setErrorMessage("This user is already a member.");
            return;
        }

        bubbleModel.addMember(user);

        setBubbleMembers((current) => ({
            ...current,
            [bubble.bubbleId]: bubbleModel.members,
        }));

        setMemberEmail("");
        setSelectedBubble(null);
        setErrorMessage("");
    }

    function handleRemoveMember(bubble: BubbleRecord, userId: string) {
        const currentMembers = bubbleMembers[bubble.bubbleId] || [];

        const bubbleModel = new Bubble(
            bubble.bubbleId,
            bubble.name,
            "demo-admin",
            bubble.isPrivate,
            bubble.details,
            [...currentMembers]
        );

        bubbleModel.removeMember(userId);

        setBubbleMembers((current) => ({
            ...current,
            [bubble.bubbleId]: bubbleModel.members,
        }));
    }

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

                            <p>
                                Members: {bubbleMembers[bubble.bubbleId]?.length || 0}
                            </p>

                            <div className="bubble-actions">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedBubble(bubble);
                                        setMemberEmail("");
                                        setErrorMessage("");
                                    }}
                                >
                                    Add Member
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowQR(bubble)}
                                >
                                    Show QR Code
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleDeleteBubble(bubble.bubbleId)
                                    }
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add member modal */}
            {selectedBubble && (
                <div className="modal-overlay">
                    <div className="modal">
                        <button
                            className="modal-close"
                            onClick={() => setSelectedBubble(null)}
                        >
                            ×
                        </button>

                        <h2>Add Members</h2>
                        <p>
                            Add a user to {selectedBubble.name}
                        </p>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                handleAddMember(selectedBubble);
                            }}
                        >
                            <label htmlFor="member-email">
                                User email
                            </label>

                            <input
                                id="member-email"
                                type="email"
                                placeholder="Enter user email"
                                value={memberEmail}
                                onChange={(event) =>
                                    setMemberEmail(event.target.value)
                                }
                                required
                            />

                            <button type="submit" className="button-row-button">
                                
                                Add User
                            </button>
                        </form>

                        <h3>Current Members</h3>

                        {(bubbleMembers[selectedBubble.bubbleId] || []).length === 0 ? (
                            <p>No members have been added yet.</p>
                        ) : (
                            (bubbleMembers[selectedBubble.bubbleId] || []).map((user) => (
                                <div className="member-row" key={user.userId}>
                                    <div>
                                        <strong>{user.name}</strong>
                                        <p>{user.email}</p>
                                    </div>

                                    <button
                                        type="button"
                                        className="button-row-button"
                                        onClick={() =>
                                            handleRemoveMember(selectedBubble, user.userId)
                                        }
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* QR Code Modal */}
            {showQR && (
                <div className="modal-overlay">
                    <div className="modal qr-modal">
                        <button
                            className="modal-close"
                            onClick={() => setShowQR(null)}
                        >
                            ×
                        </button>

                        <h2>{showQR.name}</h2>
                        <p>Scan this code to join the Bubble.</p>

                        {/* example.com is a placeholder - will be replaced later with the join page/login for Bubbles app */}
                        <div className="qr-container">
                            <QRCodeSVG 
                                value={`https://example.com/join?bubbleId=${showQR.bubbleId}`}
                                size={220}
                                level="H"
                            />
                        </div>

                        <p>Bubble ID: {showQR.bubbleId}</p>

                        <button
                            type="button"
                            className="button-row-button"
                            onClick={() => window.print()}
                        >
                            Print QR Code
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

export default BubbleDashboard;