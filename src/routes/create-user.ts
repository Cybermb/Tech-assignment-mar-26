import { Hono } from "hono"
import { db } from "../lib/db"
import z from "zod"

export const createUser = new Hono()

export const createUserSchema = z.object({
    name: z.string(),
    email: z.email(),
    mobile: z.number(),
    mobileCountryCode: z.string(),
    company: z.string().optional(),
    allergyNotice: z.string().optional(),
})

createUser.post("/", async (c) => {
    const body = await c.req.json()
    const input = createUserSchema.safeParse(body)

    if (!input.success)
        return c.json(
            { message: "Invalid input", errors: input.error.message },
            400,
        )

    await db.participant.create({
        data: { ...input.data, mobile: input.data.mobile.toString() },
    })
    return c.json({ message: "User created", ...input.data })
})
