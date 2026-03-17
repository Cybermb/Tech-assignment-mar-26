import { Hono } from "hono"
import { db } from "../lib/db"
import z from "zod"

export const getParticipants = new Hono()

const createWorkshopSchema = z.object({
    workshopId: z.string(),
})

getParticipants.post("/", async (c) => {
    const body = await c.req.json()
    const input = createWorkshopSchema.safeParse(body)

    if (!input.success)
        return c.json(
            { message: "Invalid input", errors: input.error.message },
            400,
        )

    const unmappedParticipants = await db.participant.findMany({
        where: { id: input.data.workshopId },
    })

    const participants = unmappedParticipants.map(({ name, email }) => ({
        name,
        email,
    }))

    // return name and email of participants for the given workshop id
    return c.json({ participants })
})
