//api endpoints regarding code after submissions
//functions stored in controller/userSubmission.js

const express = require("express");
const submitRouter = express.Router();
const adminMiddleware = require("../middleware/adminMiddleware");
const userMiddleware = require("../middleware/userMiddleware");
const {submittedCode , runCode} = require("../controllers/userSubmission");
const submitCodeRateLimiter = require("../middleware/submitCodeRateLimiter");

submitRouter.post("/submit/:id" , userMiddleware , submitCodeRateLimiter, submittedCode);
submitRouter.post("/run/:id" , userMiddleware , submitCodeRateLimiter, runCode);

module.exports = submitRouter;