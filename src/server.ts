import "dotenv/config"; 
import app from "./app";
import connectDatabase from "./config/db.config";
import { expireBookings } from "./controllers/booking.controller";
import ENV_CONFIG from "./config/env.config";

export const server = async() => {
    await connectDatabase(ENV_CONFIG.db_uri)
    expireBookings(); // Start the booking expiration interval
    app.listen(ENV_CONFIG.port ,()=> {
    console.log(`server is running on http://localhost:${ENV_CONFIG.port}`)
})
}
server().catch((error) => {
    console.error("Error starting server:", error);
    process.exit(1);
});