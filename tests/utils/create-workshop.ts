import { faker } from "@faker-js/faker"
import { db } from "../../src/lib/db"
import { Prisma } from "../../generated/prisma/client"

export const createMockWorkshop = async (
    overrides?: Partial<Prisma.WorkshopCreateInput>,
) => {
    return db.workshop.create({
        data: {
            name: `Workshop ${faker.hacker.phrase()}`,
            date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days from now
            priceCents: 10000,
            ...overrides,
        },
    })
}
