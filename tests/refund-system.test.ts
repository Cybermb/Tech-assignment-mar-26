import { expect, test } from "bun:test"
import app from "../src"
import { db } from "../src/lib/db"
import { createMockUser } from "./utils/create-user"

test("Refund system works correctly", async () => {
    const workshops = await db.workshop.findMany()
    const workshopIds = [
        workshops[0].id, // 5 days from now
        workshops[4].id, // 25 days from now
        workshops[9].id, // 50 days from now
    ]
    const participant = await createMockUser()

    // step 1: register participant for workshops
    const registrationResponse = await app.request("/register-workshop", {
        method: "POST",
        body: JSON.stringify({
            userId: participant.id,
            workshopIds,
        }),
    })

    expect(registrationResponse.status).toBe(200)

    const pendingPayment = await db.payment.findFirst({
        where: {
            participantId: participant.id,
            workshops: { every: { id: { in: workshopIds } } },
        },
    })

    expect(pendingPayment?.status).toBe("PENDING")

    // step 2: complete payment
    const paymentResponse = await app.request("/complete-payment", {
        method: "POST",
        body: JSON.stringify({
            paymentId: pendingPayment?.id,
            success: true,
        }),
    })

    expect(paymentResponse.status).toBe(200)

    const completedPayment = await db.payment.findFirst({
        where: {
            participantId: participant.id,
            workshops: { every: { id: { in: workshopIds } } },
        },
    })

    expect(completedPayment?.status).toBe("COMPLETED")

    // step 3: cancel first workshop and expect refund to be 0
    // since it's less than 14 days until the workshop
    const cancelResponseFirst = await app.request("/cancel-participation", {
        method: "POST",
        body: JSON.stringify({
            userId: participant.id,
            workshopId: workshopIds[0],
        }),
    })

    expect(cancelResponseFirst.status).toBe(200)

    const partialRefundPayment = await db.payment.findFirst({
        where: {
            participantId: participant.id,
            workshops: { every: { id: { in: workshopIds } } },
        },
    })

    expect(partialRefundPayment?.status).toBe("PARTIAL_REFUND")
    expect(partialRefundPayment?.refundedAmountCents).toBe(0)

    // step 4: cancel second workshop and expect refund to be 50%
    // since it's between 14 and 30 days until the workshop
    const cancelResponseSecond = await app.request("/cancel-participation", {
        method: "POST",
        body: JSON.stringify({
            userId: participant.id,
            workshopId: workshopIds[1],
        }),
    })

    expect(cancelResponseSecond.status).toBe(200)

    const fullRefundPayment = await db.payment.findFirstOrThrow({
        where: {
            participantId: participant.id,
            workshops: { every: { id: { in: workshopIds } } },
        },
    })

    expect(fullRefundPayment.status).toBe("PARTIAL_REFUND")
    expect(fullRefundPayment.refundedAmountCents).toBe(
        workshops[4].priceCents * 0.5,
    )

    // step 4: cancel third workshop and expect refund to be 100%
    // since it's more than 30 days until the workshop

    const cancelResponseThird = await app.request("/cancel-participation", {
        method: "POST",
        body: JSON.stringify({
            userId: participant.id,
            workshopId: workshopIds[2],
        }),
    })

    expect(cancelResponseThird.status).toBe(200)

    const finalRefundPayment = await db.payment.findFirstOrThrow({
        where: {
            participantId: participant.id,
            workshops: { every: { id: { in: workshopIds } } },
        },
    })

    expect(finalRefundPayment.status).toBe("PARTIAL_REFUND")
    expect(finalRefundPayment.refundedAmountCents).toBe(
        workshops[4].priceCents * 0.5 + workshops[9].priceCents,
    )
})
