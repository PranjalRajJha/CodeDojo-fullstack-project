//Chatbot Route 
const express = require("express");
const userMiddleware = require("../middleware/userMiddleware");
const aiRouter = express.Router();
const { solveDoubt } = require("../controllers/userDoubt");

aiRouter.post("/chat",userMiddleware , solveDoubt);

module.exports = aiRouter;