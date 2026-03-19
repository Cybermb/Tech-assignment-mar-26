import { faker } from "@faker-js/faker"
import { db } from "../../src/lib/db"

export const createMockUser = async () => {
    return db.participant.create({
        data: {
            name: `Participant ${faker.person.fullName()}`,
            email: faker.internet.email(),
            mobile: faker.number
                .int({ min: 10000000, max: 99999999 })
                .toString(),
            mobileCountryCode: `+47`,
            company: faker.company.name(),
        },
    })
}
