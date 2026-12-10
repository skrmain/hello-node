export interface User {
    id: string;
    name: string;
    email: string;
    age: number;
}

export type UserEvent =
    | { type: "created"; user: User }
    | { type: "updated"; user: User }
    | { type: "deleted"; userId: string };
