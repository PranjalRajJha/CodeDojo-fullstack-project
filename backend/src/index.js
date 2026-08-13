const express = require("express");
const app = express();
require("dotenv").config();
const main = require("./config/db");
const cookieParser = require("cookie-parser");
const authRouter = require("./routes/userAuth");
const redisClient = require("./config/redis");
const problemRouter = require("./routes/problemCreation");
const submitRouter = require("./routes/submit");
const cors = require("cors");
const aiRouter = require("./routes/Chatbot");


app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use("/user", authRouter);
app.use("/problem",problemRouter);
app.use("/submission",submitRouter);
app.use("/chatBot" , aiRouter);

const initializeConnection = async()=>{
    try{
        await Promise.all([main(),redisClient.connect()]);
        console.log("Mongo + Redis connected");
        app.listen(process.env.PORT, ()=>{
        console.log("server listening at port no: "+process.env.PORT);
        })
    }catch (err) {
    res.status(401).send("Error: " + err.message);
    }
}
initializeConnection();
