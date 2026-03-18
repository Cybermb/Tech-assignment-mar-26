import { beforeAll, afterAll } from "bun:test"
import { execSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { db } from "../src/lib/db"
import { faker } from "@faker-js/faker"

let dbPath: string

beforeAll(() => {
    dbPath = path.join(process.cwd(), `test-${randomUUID()}.db`)

    process.env.DATABASE_URL = `file:${dbPath}`

    execSync("bunx prisma db push", {
        stdio: "inherit",
        env: process.env,
    })

    // Seed the workshops table with some data for testing
    const now = Date.now()
    const DAY_TS = 1000 * 60 * 60 * 24

    db.workshop.createMany({
        data: Array.from({ length: 10 }, (_, i) => ({
            name: `Workshop ${faker.hacker.phrase()}`,
            date: new Date(now + DAY_TS * (i + 5)), // 5, 10, 15, 20... days from now
            priceCents: 10000,
        })),
    })

    db.participant.createMany({
        data: Array.from({ length: 10 }, (_, i) => ({
            name: `Participant ${faker.person.firstName()}`,
            email: faker.internet.email(),
            mobile: faker.number
                .int({ min: 10000000, max: 99999999 })
                .toString(),
            mobileCountryCode: `+47`,
            company: faker.company.name(),
        })),
    })
})

afterAll(() => {
    if (fs.existsSync(dbPath)) {
        fs.unlinkSync(dbPath)
    }
})
