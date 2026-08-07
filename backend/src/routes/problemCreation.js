// Api endpoints for problems/questions in this file,
// Create,Fetch,Update,Delete
const express = require("express");
const problemRouter = express.Router();
const adminMiddleware = require("../middleware/adminMiddleware");
const userMiddleware = require("../middleware/userMiddleware");
const { createProblem , updateProblem , deleteProblem , fetchProblemById , fetchAllProblem , solvedProblem , submissionHistory } = require("../controllers/userProblem");

//admin only route (used admin middleware to authorize these routes)
problemRouter.post("/create",adminMiddleware,createProblem);
problemRouter.put("/update/:id",adminMiddleware,updateProblem);
problemRouter.delete("/delete/:id",adminMiddleware,deleteProblem);

// user accessable
problemRouter.get("/problemById/:id",userMiddleware,fetchProblemById);
problemRouter.get("/problem",userMiddleware,fetchAllProblem);
problemRouter.get("/solvedProblems",userMiddleware,solvedProblem);
problemRouter.get("/submittedProblem/:pId", userMiddleware , submissionHistory);



module.exports = problemRouter;