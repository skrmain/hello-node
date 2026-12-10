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
const subscriber = createClient({ url });

subscriber.on("error", (error: Error) => {
    console.error("Redis client error:", error);
});

async function main(): Promise<void> {
    const users = new Map<string, User>();
    const pendingEvents = new Map<string, () => void>();

    console.log("Connecting");

    await subscriber.connect();
    console.log("Connected");
    try {
        console.log(`Added Subscriber on channel ${channel}`);

        await subscriber.subscribe(channel, (message) => {
            const event = JSON.parse(message) as UserEvent;
            console.log(`EVENT Received: ${event.type}`);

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
    } finally {
        // console.log("Exit");
        // await subscriber.quit();
    }
}

main().catch((error: unknown) => {
    console.error("Redis Pub/Sub example failed:", error);
    process.exitCode = 1;
});
