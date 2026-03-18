import { Hono } from "hono"
import { createUser } from "./routes/create-user"
import { createWorkshop } from "./routes/create-workshop"
import { getParticipants } from "./routes/get-participants"
import { cancelParticipation } from "./routes/cancel-participation"
import { completePayment } from "./routes/complete-payment"
import { registerWorkshop } from "./routes/register-workshop"
import { seedDb } from "./seed-db"

const app = new Hono()

await seedDb()

app.get("/", (c) => {
    return c.json({ message: "Hello from Hono!" })
})

app.route("/create-user", createUser)
app.route("/create-workshop", createWorkshop)
app.route("/get-participants", getParticipants)
app.route("/cancel-participation", cancelParticipation)
app.route("/complete-payment", completePayment)
app.route("/register-workshop", registerWorkshop)

// handling unexpected errors
app.onError((err, c) => {
    console.error("Caught an error:", err.message)

    // Log the full error for debugging
    console.error(err)

    return c.json({ message: "Something went wrong" }, 500)
})

export default app
