import { describe, expect, test } from "bun:test"
import { faker } from "@faker-js/faker"
import { createUserSchema } from "../src/routes/create-user"
import app from "../src"
import { db } from "../src/lib/db"

describe("Register participant registration flow", async () => {
    const workshops = await db.workshop.findMany()
    const participants = await db.participant.findMany()

    test("Can create a user", async () => {
        const response = await app.request("/create-user", {
            method: "POST",
            body: JSON.stringify({
                name: faker.person.fullName(),
                email: faker.internet.email(),
                mobile: faker.number.int({ min: 10000000, max: 99999999 }),
                mobileCountryCode: "+47",
                company: faker.company.name(),
            }),
        })

        const responseData = await response.json()
        const user = createUserSchema.parse(responseData)

        expect(response.status).toBe(200)
        expect(user).toHaveProperty("name")
        expect(user).toHaveProperty("email")
    })

    test("Can register participant for a workshop", async () => {
        const participant = participants[0]
        const workshop = workshops[0]

        const response = await app.request("/register-workshop", {
            method: "POST",
            body: JSON.stringify({
                userId: participant.id,
                workshopIds: [workshop.id],
            }),
        })

        expect(response.status).toBe(200)

        const payment = await db.payment.findFirst({
            where: {
                participantId: participant.id,
                workshops: { some: { id: workshop.id } },
            },
        })

        expect(payment?.status).toBe("PENDING")
    })

    test("Can complete a payment and update workshop participant list", async () => {
        const participant = participants[0]
        const workshop = workshops[0]

        const paymentPending = await db.payment.findFirst({
            where: {
                participantId: participant.id,
                workshops: { some: { id: workshop.id } },
            },
        })

        const response = await app.request("/complete-payment", {
            method: "POST",
            body: JSON.stringify({
                paymentId: paymentPending?.id,
                success: true,
            }),
        })

        expect(response.status).toBe(200)

        const paymentCompleted = await db.payment.findFirst({
            where: {
                participantId: participant.id,
                workshops: { some: { id: workshop.id } },
            },
        })

        expect(paymentCompleted?.status).toBe("COMPLETED")

        const workshopWithParticipants = await db.workshop.findFirst({
            where: { id: workshop.id },
            include: { participants: true },
        })

        expect(workshopWithParticipants?.participants).toContainEqual(
            participant,
        )
    })

    test("User cannot register for the same workshop twice", async () => {
        const participant = participants[0]
        const workshop = workshops[0]

        const response = await app.request("/register-workshop", {
            method: "POST",
            body: JSON.stringify({
                userId: participant.id,
                workshopIds: [workshop.id],
            }),
        })

        expect(response.status).toBe(409)
    })
})
