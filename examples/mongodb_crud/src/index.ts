import { MongoClient, ObjectId } from "mongodb";

interface UserDocument {
    _id?: ObjectId;
    name: string;
    email: string;
    age: number;
}

const uri = process.env.MONGODB_URI;

if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set.");
}

const client = new MongoClient(uri);

async function main(): Promise<void> {
    await client.connect();

    try {
        const users = client.db("hello-node").collection<UserDocument>("users");
        const insertResult = await users.insertOne({
            name: "Sample User",
            email: "sample@example.com",
            age: 30,
        });
        const userId = insertResult.insertedId;

        console.log("Created:", await users.findOne({ _id: userId }));

        const updateResult = await users.updateOne({ _id: userId }, { $set: { age: 31 } });
        if (updateResult.matchedCount !== 1) {
            throw new Error("The inserted user could not be found for update.");
        }
        console.log("Updated:", await users.findOne({ _id: userId }));

        const deleteResult = await users.deleteOne({ _id: userId });
        if (deleteResult.deletedCount !== 1) {
            throw new Error("The inserted user could not be found for deletion.");
        }
        console.log("Deleted user:", userId.toHexString());
    } finally {
        await client.close();
    }
}

main().catch((error: unknown) => {
    console.error("MongoDB CRUD example failed:", error);
    process.exitCode = 1;
});
