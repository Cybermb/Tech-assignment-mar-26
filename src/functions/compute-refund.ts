import { db } from "../lib/db"

/** compute refund amount based on how many days before the workshop date the cancellation is made */
export const computeRefund = async (workshopId: string) => {
    // get workshop date and price from db
    const { date, priceCents } = await db.workshop
        .findFirstOrThrow({
            where: { id: workshopId },
            select: { date: true, priceCents: true },
        })
        .catch((error) => {
            console.error("Error fetching workshop details:", error)
            throw new Error("Error fetching workshop details")
        })

    const now = new Date()
    const daysBefore = Math.ceil(
        (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    )

    // full refund for 31+ days
    if (daysBefore >= 31) return priceCents

    // 50% refund for 14-30 days
    if (daysBefore >= 14) return Math.floor(priceCents * 0.5)

    // no refund for 0-13 days
    return 0
}
