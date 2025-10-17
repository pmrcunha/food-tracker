# Food Tracker

![Weekend Project](https://img.shields.io/badge/kind-weekend_project-blue)

I had to go through a restrictive diet for a while, and got
tired of using notes to track what I eat, so I built this over 
a weekend and deployed it on my home server.

It's a **Hono** server using **SQLite** and **Drizzle** for data persistence, 
and **HTMX** and **Alpine** for the UI. Used [Basecoat](https://basecoatui.com/) as a component library, a clone of shadcn which only uses plain HTML and some Alpine.  

<img width="2790" height="1582" alt="food-tracker-screenshot" src="https://github.com/user-attachments/assets/cc06f71e-302c-4d25-a565-bbae2f58b17a" />

## Usage

```sh
# 1. Install dependencies
pnpm install

# 2. Create a file for your sqlite database.
# In a directory that we will use as a docker volume
mkdir data
touch data/data.db

# 3. Initialize the database
export DB_FILE_NAME="file:./data/data.db"
pnpm run db:push

# 4. Create a user
# Didn't build a UI for this, but we have drizzle studio!
pnpm run db:studio
# Create a User, with a name and ID

# 5. Finally, lets run this thing
pnpm dev
open http://localhost:3000
```

To run in docker:

```sh
# Make sure you have an initialized database, with a user,
# as described above

# 1. Make sure your database file and folder have write permissions 
# before you create the volume
chmod 666 data/data.db
chmod 777 data
# this is probably too permissive for data you really care about,
# but we're just having fun, right?

# 2. Run your container
docker compose up

# 3. Visit the app
open http://localhost:3337
```
