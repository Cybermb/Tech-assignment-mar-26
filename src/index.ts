import { Hono } from "hono"

const app = new Hono()

app.get("/", (c) => {
    return c.json({ message: "Hello from Hono!" })
})

// handling unexpected errors
app.onError((err, c) => {
    console.error("Caught an error:", err.message)

    // Log the full error for debugging
    console.error(err)

    return c.json({ message: "Something went wrong" }, 500)
})

export default app
