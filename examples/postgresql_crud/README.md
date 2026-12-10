# Setup

```sql
-- psql -U local_dev

-- \l -- list databases
-- \dt -- list tables

-- Create the database
CREATE DATABASE "hello-node";

-- switch database
-- \c hello-node

-- Create table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    age INTEGER NOT NULL
);
```
