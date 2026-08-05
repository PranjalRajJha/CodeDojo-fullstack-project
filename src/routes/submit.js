//api endpoints regarding code after submissions
//functions stored in controller/userSubmission.js

const express = require("express");
const submitRouter = express.Router();
const adminMiddleware = require("../middleware/adminMiddleware");
const userMiddleware = require("../middleware/userMiddleware");
const {submittedCode , runCode} = require("../controllers/userSubmission");

submitRouter.post("/submit/:id" , userMiddleware , submittedCode);
submitRouter.post("/run/:id" , userMiddleware , runCode);

module.exports = submitRouter;