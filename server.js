import express from "express";
import cors from "cors";
import 'dotenv/config';
import connectDB from "./configs/mongodb.js";
import { ClerkWebhooks } from "./controllers/webhooks.js";
import educatorRouter from "./router/educatorRoutes.js";
import {clerkMiddleware} from "@clerk/express"
import connectCloudinary from "./configs/ckoudinary.js";
import courseRouter from "./router/courseRouter.js";
import userRouter from "./router/userRouter.js";


const app = express();


// Middlewares
app.use(cors());
app.use( clerkMiddleware())
app.use(express.json());



// Routes
app.get("/", (req, res) => {res.send("API Working");});
app.post("/clerk", express.json(), ClerkWebhooks);
app.use('/api/educator', express.json(),  educatorRouter)
app.use('/api/course', express.json(),  courseRouter)
app.use('/api/user', express.json(),  userRouter)


const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDB();
    await connectCloudinary()
    app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(" DB connection failed:", err);
    process.exit(1);
  }
};

startServer();
