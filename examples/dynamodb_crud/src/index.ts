import { randomUUID } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
    DeleteCommand,
    DynamoDBDocumentClient,
    GetCommand,
    PutCommand,
    UpdateCommand
} from "@aws-sdk/lib-dynamodb";

interface User {
    id: string;
    name: string;
    email: string;
    age: number;
}

const tableName = process.env.DYNAMODB_TABLE ?? "hello-node-users";
const client = DynamoDBDocumentClient.from(
    new DynamoDBClient({
        region: process.env.AWS_REGION ?? "us-east-1"
    })
);

async function main(): Promise<void> {
    const user: User = {
        id: randomUUID(),
        name: "Sample User",
        email: "sample@example.com",
        age: 30
    };

    try {
        await client.send(
            new PutCommand({
                TableName: tableName,
                Item: user
            })
        );

        const created = await client.send(
            new GetCommand({
                TableName: tableName,
                Key: { id: user.id }
            })
        );
        if (!created.Item) {
            throw new Error("The inserted user could not be found.");
        }
        console.log("Created:", created.Item);

        const updated = await client.send(
            new UpdateCommand({
                TableName: tableName,
                Key: { id: user.id },
                UpdateExpression: "SET #age = :age",
                ExpressionAttributeNames: { "#age": "age" },
                ExpressionAttributeValues: { ":age": 31 },
                ReturnValues: "ALL_NEW"
            })
        );
        if (!updated.Attributes) {
            throw new Error("The inserted user could not be found for update.");
        }
        console.log("Updated:", updated.Attributes);

        const deleted = await client.send(
            new DeleteCommand({
                TableName: tableName,
                Key: { id: user.id },
                ReturnValues: "ALL_OLD"
            })
        );
        if (!deleted.Attributes) {
            throw new Error("The inserted user could not be found for deletion.");
        }
        console.log("Deleted user:", user.id);
    } finally {
        client.destroy();
    }
}

main().catch((error: unknown) => {
    console.error("DynamoDB CRUD example failed:", error);
    process.exitCode = 1;
});
