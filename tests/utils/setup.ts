import { faker } from "@faker-js/faker"
import { execSync } from "node:child_process"
import { db } from "../../src/lib/db"

const initSetup = async () => {
    // Reset the test database by running Prisma migrations
    execSync("bunx prisma migrate reset --force", {
        stdio: "inherit",
        env: process.env,
    })

    // Push the Prisma schema to the test database
    execSync("bunx prisma db push", {
        stdio: "inherit",
        env: process.env,
    })

    // Seed the workshops table with some data for testing
    const now = Date.now()
    const DAY_TS = 1000 * 60 * 60 * 24

    await db.workshop.createMany({
        data: Array.from({ length: 10 }, (_, i) => ({
            name: `Workshop ${faker.hacker.phrase()}`,
            date: new Date(now + DAY_TS * (i * 5 + 5)), // 5, 10, 15, 20... days from now
            priceCents: 10000,
        })),
    })

    await db.participant.createMany({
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
}

await initSetup()
