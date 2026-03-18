import { Hono } from "hono"
import { db } from "../lib/db"
import z from "zod"

export const getParticipants = new Hono()

getParticipants.get("/:workshopId", async (c) => {
    const workshopId = c.req.param("workshopId")

    const unmappedParticipants = await db.participant.findMany({
        where: { id: workshopId },
    })

    const participants = unmappedParticipants.map(({ name, email }) => ({
        name,
        email,
    }))

    // return name and email of participants for the given workshop id
    return c.json({ participants })
})
