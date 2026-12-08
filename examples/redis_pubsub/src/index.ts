import { randomUUID } from "node:crypto";
import { createClient } from "redis";

interface User {
    id: string;
    name: string;
    email: string;
    age: number;
}

type UserEvent =
    | { type: "created"; user: User }
    | { type: "updated"; user: User }
    | { type: "deleted"; userId: string };

const url = process.env.REDIS_URL ?? "redis://127.0.0.1:6379";
const channel = "hello-node:users:events";
const publisher = createClient({ url });
const subscriber = publisher.duplicate();
for (const client of [publisher, subscriber]) {
    client.on("error", (error: Error) => {
        console.error("Redis client error:", error);
    });
}

async function main(): Promise<void> {
    const users = new Map<string, User>();
    const pendingEvents = new Map<string, () => void>();

    await Promise.all([publisher.connect(), subscriber.connect()]);
    try {
        await subscriber.subscribe(channel, (message) => {
            const event = JSON.parse(message) as UserEvent;
            switch (event.type) {
                case "created":
                case "updated":
                    users.set(event.user.id, event.user);
                    console.log(`${event.type}:`, users.get(event.user.id));
                    pendingEvents.get(event.user.id)?.();
                    pendingEvents.delete(event.user.id);
                    break;
                case "deleted":
                    users.delete(event.userId);
                    console.log("deleted:", event.userId);
                    pendingEvents.get(event.userId)?.();
                    pendingEvents.delete(event.userId);
                    break;
            }
        });

        async function publishAndWait(event: UserEvent, userId: string): Promise<void> {
            let resolveReceived!: () => void;
            const received = new Promise<void>((resolve) => {
                resolveReceived = resolve;
            });
            pendingEvents.set(userId, resolveReceived);
            try {
                await publisher.publish(channel, JSON.stringify(event));
                await received;
            } finally {
                pendingEvents.delete(userId);
            }
        }

        const user: User = {
            id: randomUUID(),
            name: "Sample User",
            email: "sample@example.com",
            age: 30
        };
        await publishAndWait({ type: "created", user }, user.id);
        const updatedUser = { ...user, age: 31 };
        await publishAndWait({ type: "updated", user: updatedUser }, user.id);
        await publishAndWait({ type: "deleted", userId: user.id }, user.id);
    } finally {
        await Promise.all([subscriber.quit(), publisher.quit()]);
    }
}

main().catch((error: unknown) => {
    console.error("Redis Pub/Sub example failed:", error);
    process.exitCode = 1;
});
