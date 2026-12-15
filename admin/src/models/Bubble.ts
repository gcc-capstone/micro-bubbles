import type { User } from "./User";

// for customize method
type BubbleUpdates = {
    name: string;
    isPrivate: boolean;
    details: string | null;
    color: string;
};

export class Bubble {
    readonly bubbleId: string;
    name: string;
    ownerId: string;
    isPrivate: boolean;
    details: string | null;
    members: User[];
    color: string;

    constructor(
        bubbleId: string,
        name: string,
        ownerId: string,
        isPrivate: boolean,
        details: string | null = null,
        members: User[] = [],
        color: string = "#3E8ED0"
    ) {
        this.bubbleId = bubbleId;
        this.name = name;
        this.ownerId = ownerId;
        this.isPrivate = isPrivate;
        this.details = details;
        this.members = members;
        this.color = color;
    }

    addMember(user: User): void {
        const alreadyMember = this.members.some(
            (member) => member.userId === user.userId
        );

        if (!alreadyMember) {
            this.members.push(user);
        }
    }

    removeMember(userId: string): void {
        this.members = this.members.filter(
            (member) => member.userId !== userId
        );    
    }

    customize(updates: Partial<BubbleUpdates>): void {
        if (updates.name !== undefined) {
            this.name = updates.name;
        }
        if (updates.isPrivate !== undefined) {
            this.isPrivate = updates.isPrivate;
        }
        if (updates.details !== undefined) {
            this.details = updates.details;
        }
        if (updates.color !== undefined) {
            this.color = updates.color;
        }
    }
}