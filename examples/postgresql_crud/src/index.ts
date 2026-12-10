import { randomUUID } from "node:crypto";
import { Pool } from "pg";

interface User {
    id: number;
    name: string;
    email: string;
    age: number;
}

const dbUrl = process.env.POSTGRES_URL ?? "postgres://postgres:postgres@127.0.0.1:5432/hello-node";

const pool = new Pool({ connectionString: dbUrl });

async function main(): Promise<void> {
    try {
        // 1. CREATE
        const insertResult = await pool.query<User>(
            `INSERT INTO users (name, email, age)
             VALUES ($1, $2, $3)
             RETURNING id, name, email, age`,
            ["Sample User", `sample-${randomUUID()}@example.com`, 30],
        );
        const user = insertResult.rows[0];
        if (!user) {
            throw new Error("PostgreSQL did not return the inserted user.");
        }
        console.log("Created:", user);

        // 2. UPDATE
        const updateResult = await pool.query<User>(
            `UPDATE users
             SET age = $1
             WHERE id = $2
             RETURNING id, name, email, age`,
            [31, user.id],
        );
        const updatedUser = updateResult.rows[0];
        if (!updatedUser) {
            throw new Error("The inserted user could not be found for update.");
        }
        console.log("Updated:", updatedUser);

        // 3. DELETE
        const deleteResult = await pool.query("DELETE FROM users WHERE id = $1", [user.id]);
        if (deleteResult.rowCount !== 1) {
            throw new Error("The inserted user could not be found for deletion.");
        }
        console.log("Deleted user:", user.id);
    } finally {
        await pool.end();
    }
}

main().catch((error: unknown) => {
    console.error("PostgreSQL CRUD example failed:", error);
    process.exitCode = 1;
});
