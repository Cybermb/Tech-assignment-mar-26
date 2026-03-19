import { Hono } from "hono"
import z from "zod"
import { db } from "../lib/db"

export const registerWorkshop = new Hono()

export const registerWorkshopSchema = z.object({
    userId: z.string(),
    workshopIds: z.array(z.string()).max(3),
})

registerWorkshop.post("/", async (c) => {
    const body = await c.req.json()
    const input = registerWorkshopSchema.safeParse(body)

    if (!input.success)
        return c.json(
            { message: "Invalid input", errors: input.error.message },
            400,
        )

    const existingPayments = await db.payment.findMany({
        where: {
            participantId: input.data.userId,
            workshops: {
                some: { id: { in: input.data.workshopIds } },
            },
        },
        select: { workshops: true },
    })

    if (existingPayments.length > 0)
        return c.json(
            { message: "User already registered for one or more workshops" },
            409,
        )

    await db.payment.create({
        data: {
            participantId: input.data.userId,
            workshops: {
                connect: input.data.workshopIds.map((id) => ({ id })),
            },
            amountCents: 1000 * input.data.workshopIds.length,
        },
    })

    return c.json({ message: "Registration successful, waiting for payment" })
})
