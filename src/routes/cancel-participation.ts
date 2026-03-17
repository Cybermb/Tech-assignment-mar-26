import { Hono } from "hono"
import z from "zod"
import { db } from "../lib/db"
import { computeRefund } from "../functions/compute-refund"

export const cancelParticipation = new Hono()

const cancelParticipationSchema = z.object({
    userId: z.string(),
    workshopId: z.string(),
})

cancelParticipation.post("/", async (c) => {
    const body = await c.req.json()
    const input = cancelParticipationSchema.safeParse(body)

    if (!input.success)
        return c.json(
            { message: "Invalid input", errors: input.error.message },
            400,
        )

    // result should be unique since a user can only register once for a workshop
    const payment = await db.payment
        .findFirstOrThrow({
            where: {
                participantId: input.data.userId,
                workshops: {
                    some: { id: input.data.workshopId },
                },
            },
        })
        .catch(() => {
            console.error(
                "Error finding payment for user",
                input.data.userId,
                "and workshop",
                input.data.workshopId,
            )
            throw new Error("Failed to find payment for cancellation")
        })

    // get refund amount
    const refund = await computeRefund(input.data.workshopId)
    const isFullRefund =
        refund + payment.refundedAmountCents === payment.amountCents

    // update payment with refund amount
    await db.payment.update({
        where: { id: payment.id },
        data: {
            refundedAmountCents: { increment: refund },
            status: isFullRefund ? "FULL_REFUND" : "PARTIAL_REFUND",
        },
    })

    return c.json({ message: "Cancellation successful" })
})
