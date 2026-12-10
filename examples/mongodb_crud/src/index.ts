import { MongoClient, ObjectId } from "mongodb";

interface UserDocument {
    _id?: ObjectId;
    name: string;
    email: string;
    age: number;
}

const uri = process.env.MONGODB_URI;
const dbName = "hello-node";

if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set.");
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 3000 });

client.on("connectionCreated", (_e) => {
    console.log(`MongoDB Connection Created to DB: '${dbName}'`);
});

const data: UserDocument = {
    name: "Sample User",
    email: "sample@example.com",
    age: 30,
};

async function main(): Promise<void> {
    await client.connect();

    try {
        const users = client.db(dbName).collection<UserDocument>("users");

        // 1. CREATE
        const insertResult = await users.insertOne(data);
        const userId = insertResult.insertedId;

        // 2. READ
        console.log("Created user:", await users.findOne({ _id: userId }));

        // 3. UPDATE
        const updateResult = await users.updateOne({ _id: userId }, { $set: { age: 31 } });
        if (updateResult.matchedCount !== 1) {
            throw new Error("The inserted user could not be found for update.");
        }
        console.log("Updated user:", await users.findOne({ _id: userId }));

        // 4. DELETE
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
