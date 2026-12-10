import { randomUUID } from "node:crypto";
import { createClient } from "redis";
import { User, UserEvent } from "./types";

const url = process.env.REDIS_URL ?? "redis://127.0.0.1:6379";

const channel = "hello-node:users:events";
const publisher = createClient({ url });

publisher.on("error", (error: Error) => {
    console.error("Redis client error:", error);
});

const user: User = {
    id: randomUUID(),
    name: "Sample User",
    email: "sample@example.com",
    age: 30,
};

async function main(): Promise<void> {
    const pendingEvents = new Map<string, () => void>();

    console.log("Connecting");

    await publisher.connect();
    try {
        // async function publishAndWait(event: UserEvent, userId: string): Promise<void> {
        //     let resolveReceived!: () => void;
        //     const received = new Promise<void>((resolve) => {
        //         resolveReceived = resolve;
        //     });
        //     pendingEvents.set(userId, resolveReceived);
        //     try {
        //         await publisher.publish(channel, JSON.stringify(event));
        //         await received;
        //     } finally {
        //         pendingEvents.delete(userId);
        //     }
        // }

        async function publish(event: UserEvent, userId: string): Promise<void> {
            console.log(`Publishing to channel ${channel}: ${event.type}`);

            await publisher.publish(channel, JSON.stringify(event));
        }

        await publish({ type: "created", user }, user.id);
        console.log("published: Created");

        const updatedUser = { ...user, age: 31 };
        await publish({ type: "updated", user: updatedUser }, user.id);
        console.log("published: Updated");
        await publish({ type: "deleted", userId: user.id }, user.id);
        console.log("published: Deleted");
    } finally {
        await publisher.quit();
    }
}

main().catch((error: unknown) => {
    console.error("Redis Pub/Sub example failed:", error);
    process.exitCode = 1;
});
