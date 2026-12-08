# Setup

The PostgreSQL example expects a database named `hello-node` and a `users`
table. PostgreSQL requires quoting database names that contain hyphens. Connect
to the default `postgres` database and create the example database:

```sql
CREATE DATABASE "hello-node";
```

Then connect to it (`psql -U postgres -d hello-node`) and create the table:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    age INTEGER NOT NULL
);
```

Set `DATABASE_URL` to your PostgreSQL connection string. The default is
`postgres://postgres:postgres@127.0.0.1:5432/hello-node`.
