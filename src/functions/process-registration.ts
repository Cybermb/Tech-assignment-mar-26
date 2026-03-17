import { db } from "../lib/db"

/** @returns the participant id if successfully registered, otherwise null */
export const processRegistration = async (
    workshopId: string,
): Promise<void> => {
    // find the first participant in the waitlist for the given workshop id
    // order by id to ensure first come first serve
    const result = await db.waitlist.findFirstOrThrow({
        where: { workshopId },
        orderBy: { id: "asc" },
        select: { participant: { select: { id: true } } },
    })

    const participantId = result.participant.id

    // end process if no participant is found in the waitlist
    if (!participantId) return

    // using transaction API to ensure that the participant is added to the workshop
    // and removed from the waitlist atomically
    await db.$transaction(
        async (tx) => {
            // check if the workshop has reached its limit
            const { limit, participants } = await tx.workshop.findFirstOrThrow({
                where: { id: workshopId },
                select: { limit: true, participants: true },
            })

            if (participants.length >= limit) return

            // add participant to the workshop
            await tx.workshop.update({
                where: { id: workshopId },
                data: { participants: { connect: { id: participantId } } },
            })

            // remove participant from the waitlist
            await tx.waitlist.deleteMany({
                where: { workshopId, participantId },
            })
        },
        {
            isolationLevel: "Serializable",
        },
    )

    // on transaction success repeat the process
    return processRegistration(workshopId)
}
