import { expect, test } from "bun:test"
import app from "../src"
import { db } from "../src/lib/db"
import { createMockUser } from "./utils/create-user"
import { createMockWorkshop } from "./utils/create-workshop"

test("Concurrency for the last workshop spot", async () => {
    const workshop = await createMockWorkshop({ limit: 2 })

    const initialUser = await createMockUser()

    const restUsers = await Promise.all(
        Array.from({ length: 100 }).map(() => createMockUser()),
    )

    // Register initial user to fill the workshop
    await app.request("/register-workshop", {
        method: "POST",
        body: JSON.stringify({
            userId: initialUser.id,
            workshopIds: [workshop.id],
        }),
    })

    const initialPayment = await db.payment.findFirst({
        where: { participantId: initialUser.id },
    })

    await app.request("/complete-payment", {
        method: "POST",
        body: JSON.stringify({
            paymentId: initialPayment?.id,
            success: true,
        }),
    })

    const workshopWithOneParticipant = await db.workshop.findFirstOrThrow({
        where: { id: workshop.id },
        include: { participants: true },
    })

    expect(workshopWithOneParticipant.participants.length).toBe(1)

    // Register rest of the users concurrently for the last spot in the workshop
    await Promise.all(
        restUsers.map((user) =>
            app.request("/register-workshop", {
                method: "POST",
                body: JSON.stringify({
                    userId: user.id,
                    workshopIds: [workshop.id],
                }),
            }),
        ),
    )

    const restUserPayments = await db.payment.findMany({
        where: {
            participantId: { in: restUsers.map((user) => user.id) },
        },
    })

    // Complete payments concurrently for all users
    await Promise.all(
        restUserPayments.map((payment) =>
            app.request("/complete-payment", {
                method: "POST",
                body: JSON.stringify({
                    paymentId: payment.id,
                    success: true,
                }),
            }),
        ),
    )

    const finalWorkshop = await db.workshop.findFirstOrThrow({
        where: { id: workshop.id },
        include: { participants: true },
    })

    // Only 2 participants should be registered for the workshop
    expect(finalWorkshop.participants.length).toBe(2)
    expect(finalWorkshop.participants[0].email).toBe(initialUser.email)
    expect(finalWorkshop.participants[1].email).toBe(restUsers[0].email)
})
