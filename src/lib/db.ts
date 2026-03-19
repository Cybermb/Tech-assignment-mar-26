import "dotenv/config"
import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "../../generated/prisma/client"

// Use a singleton to avoid creating new Prisma clients on hot-reload
// and to ensure we reuse the same client across the app.
declare global {
    var __prismaClient: PrismaClient | undefined
}

const db =
    global.__prismaClient ??
    new PrismaClient({
        adapter: new PrismaLibSql({
            url: process.env.DATABASE_URL ?? "",
        }),
    })

if (process.env.NODE_ENV !== "production") {
    global.__prismaClient = db
}

export { db }
