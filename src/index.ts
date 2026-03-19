import { Hono } from "hono"
import { createUser } from "./routes/create-user"
import { createWorkshop } from "./routes/create-workshop"
import { getParticipants } from "./routes/get-participants"
import { cancelParticipation } from "./routes/cancel-participation"
import { completePayment } from "./routes/complete-payment"
import { registerWorkshop } from "./routes/register-workshop"
import { seedDb } from "./seed-db"

await seedDb()

const app = new Hono()
    .route("/create-user", createUser)
    .route("/create-workshop", createWorkshop)
    .route("/get-participants", getParticipants)
    .route("/cancel-participation", cancelParticipation)
    .route("/complete-payment", completePayment)
    .route("/register-workshop", registerWorkshop)

    // handling unexpected errors
    .onError((err, c) => {
        console.error("Caught an error:", err.message)

        // Log the full error for debugging
        console.error(err)

        return c.json({ message: "Something went wrong" }, 500)
    })

export default app
