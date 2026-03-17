import z from "zod"
import { db } from "../lib/db"
import { registerWorkshopSchema } from "../routes/register-workshop"

export const addUserToWaitlist = async ({
    userId,
    workshopIds,
}: z.infer<typeof registerWorkshopSchema>): Promise<string[]> => {
    // get existing registrations for the user
    const existingRegistrations = await db.participant.findFirst({
        where: { id: userId },
        select: {
            waitlists: { select: { workshopId: true } },
            workshops: { select: { id: true } },
        },
    })

    // check if user is already registered for the workshop
    const filteredWorkshopIds = workshopIds.filter((workshopId) => {
        const { waitlists = [], workshops = [] } = existingRegistrations ?? {}
        if (workshops.some(({ id }) => id === workshopId)) return false
        if (waitlists.some(({ workshopId: id }) => id === workshopId))
            return false
        return true
    })

    // skip registration if workshopIds is empty after filtering
    if (filteredWorkshopIds.length === 0) return []

    // add user to workshop waitlist
    await db
        .$transaction(
            filteredWorkshopIds.map((workshopId) => {
                return db.waitlist.create({
                    data: { participantId: userId, workshopId },
                })
            }),
        )
        .catch((error) => {
            console.error("Error adding user to waitlist:", error)
            throw new Error("Failed to register for workshops")
        })

    return filteredWorkshopIds
}
