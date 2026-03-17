import { Hono } from "hono"
import { db } from "../lib/db"
import z from "zod"
import { addUserToWaitlist } from "../functions/workshop-registration"
import { processRegistration } from "../functions/process-registration"

export const completePayment = new Hono()

const completePaymentSchema = z.object({
    paymentId: z.string(),
    success: z.boolean(),
})

completePayment.post("/", async (c) => {
    const body = await c.req.json()
    const input = completePaymentSchema.safeParse(body)

    if (!input.success)
        return c.json(
            { message: "Invalid input", errors: input.error.message },
            400,
        )

    if (!input.data.success) return c.json({ message: "Payment failed" })

    const payment = await db.payment
        .update({
            where: { id: input.data.paymentId },
            data: { status: "COMPLETED" },
            select: { workshops: true, participantId: true },
        })
        .catch((error) => {
            console.error("Error updating payment status:", error)
            throw new Error("Failed to update payment status")
        })

    // add user to waitlist for the given workshop ids
    // gets filtered workshop ids that the user is not already registered for
    const workshopIds = await addUserToWaitlist({
        userId: payment.participantId,
        workshopIds: payment.workshops.map((workshop) => workshop.id),
    })

    // start registration process for each workshop id which will register the
    // first user in the waitlist for each workshop
    await Promise.all(
        workshopIds.map((workshopId) => processRegistration(workshopId)),
    )

    return c.json({ message: "Payment completed" })
})
