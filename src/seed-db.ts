import { db } from "./lib/db"

const DAY_TS = 1000 * 60 * 60 * 24

export const seedDb = async () => {
    if (process.env.NODE_ENV !== "development") return
    await seedWorkshops()
    await seedParticipants()
}

const seedWorkshops = async () => {
    const workshopCount = await db.workshop.count()
    if (workshopCount) return

    const now = Date.now()

    db.workshop.createMany({
        data: [
            {
                name: "Workshop 1",
                date: new Date(now + DAY_TS * 5), // 5 days from now
                priceCents: 10000,
            },
            {
                name: "Workshop 2",
                date: new Date(now + DAY_TS * 10), // 10 days from now
                priceCents: 10000,
            },
            {
                name: "Workshop 3",
                date: new Date(now + DAY_TS * 20), // 20 days from now
                priceCents: 10000,
            },
            {
                name: "Workshop 4",
                date: new Date(now + DAY_TS * 60), // 60 days from now
                priceCents: 10000,
            },
        ],
    })

    console.log("Workshop table seeded")
}

const seedParticipants = async () => {
    const participantCount = await db.participant.count()
    if (participantCount) return

    db.participant.createMany({
        data: [
            {
                name: "John Doe",
                email: "john.doe@example.com",
                mobile: "40506070",
                mobileCountryCode: "+47",
                company: "Example Inc",
            },
            {
                name: "Jane Smith",
                email: "jane.smith@example.com",
                mobile: "40506070",
                mobileCountryCode: "+47",
            },
            {
                name: "Bob Johnson",
                email: "bob.johnson@example.com",
                mobile: "40506070",
                mobileCountryCode: "+47",
            },
            {
                name: "Alice Brown",
                email: "alice.brown@example.com",
                mobile: "40506070",
                mobileCountryCode: "+47",
                allergyNotice: "Vegan",
            },
        ],
    })

    console.log("Participant table seeded")
}
