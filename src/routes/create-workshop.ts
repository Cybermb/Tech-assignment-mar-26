import { Hono } from "hono"
import { db } from "../lib/db"
import z from "zod"

export const createWorkshop = new Hono()

const createWorkshopSchema = z.object({
    name: z.string(),
    date: z.date(),
    priceCents: z.int(),
    currency: z.string(),
    limit: z.int().optional(),
})

createWorkshop.post("/", async (c) => {
    const body = await c.req.json()
    const input = createWorkshopSchema.safeParse(body)

    if (!input.success)
        return c.json(
            { message: "Invalid input", errors: input.error.message },
            400,
        )

    await db.workshop.create({ data: input.data })
    return c.json({ message: "Workshop created" })
})
