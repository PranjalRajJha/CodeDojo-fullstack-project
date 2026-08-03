// Api endpoints for problems/questions in this file,
// Create,Fetch,Update,Delete
const express = require("express");
const problemRouter = express.Router();
const adminMiddleware = require("../middleware/adminMiddleware");
const createProblem = require("../controllers/userProblem");

//admin only route (used admin middleware to authorize these routes)
problemRouter.post("/create",adminMiddleware ,createProblem);
        // problemRouter.patch("/:id",updateProblem);
        // problemRouter.delete("/:id",deleteProblem);

//user accessable
        // problemRouter.get("/:id",fetchProblemById);
        // problemRouter.get("/",fetchAllProblem);
        // problemRouter.get("/user",solvedProblem);



module.exports = problemRouter;