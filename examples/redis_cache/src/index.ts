import { randomUUID } from "node:crypto";
import { createClient } from "redis";

interface User {
    name: string;
    email: string;
    age: number;
}

const client = createClient({
    url: process.env.REDIS_URL ?? "redis://127.0.0.1:6379"
});
client.on("error", (error: Error) => {
    console.error("Redis client error:", error);
});

async function main(): Promise<void> {
    const key = `hello-node:users:${randomUUID()}`;
    const user: User = {
        name: "Sample User",
        email: "sample@example.com",
        age: 30
    };

    await client.connect();
    try {
        await client.hSet(key, {
            name: user.name,
            email: user.email,
            age: String(user.age)
        });
        await client.expire(key, 60);
        console.log("Created:", await client.hGetAll(key));

        await client.hSet(key, { age: "31" });
        console.log("Updated:", await client.hGetAll(key));

        const deletedCount = await client.del(key);
        if (deletedCount !== 1) {
            throw new Error("The cached user could not be found for deletion.");
        }
        console.log("Deleted user cache:", key);
    } finally {
        await client.quit();
    }
}

main().catch((error: unknown) => {
    console.error("Redis cache example failed:", error);
    process.exitCode = 1;
});
