//functions used in routes/problemCreation.js are stored here.
const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");
const Problem = require("../models/problem");
const User = require("../models/user");
const SolutionVideo = require("../models/solutionVideo");
const Submission = require("../models/submission");

const createProblem = async (req,res) => {
    
    const { title ,description ,difficulty , tags, visibleTestCases, hiddenTestCases, starterCode, referenceSolution, problemCreator, constraints } = req.body;
    try{
        // source_code,language_id,stdin ,expectedoutput (sent to judge0 api)

        // this for loop code checks code of each lang and then moves to other, for ex: run code for c++ if everything ok move to js and then so on till all languages completed
        for(const {language,completeCode} of referenceSolution){
            const languageId = getLanguageById(language);
console.log("LANGUAGE RECEIVED:", language);
console.log("LANGUAGE ID:", languageId);
            const submissions = visibleTestCases.map((testcase)=>({
                source_code:completeCode,
                language_id:languageId,
                stdin:testcase.input,
                expected_output:testcase.output
            }));

            //by submitBatch,we send our code to judge0 and it sends token for each testcase
            const submitResult = await submitBatch(submissions);
            
            //by submitResult.map we take out each token sepearatly in an array
            const resultToken = submitResult.map((value)=> value.token);

            //we again hit judge0 with tokens to get status code 
            const testResult = await submitToken(resultToken);

            for (const test of testResult) {
                console.log(test);

                if (test.status_id != 3) {
                    return res.status(400).json(test);
                }
            }
        }

        //Loop succeeded means the api worked well. now store this in db
        const userProblem = await Problem.create({
            ...req.body,
            problemCreator: req.result._id
        });

        res.status(201).send("Coding Problem created successfully");
        
    }catch(err){
        res.status(400).send("error: "+err.message);
    }
}
const updateProblem = async (req,res) => {
    const { id } = req.params;
    const { title ,description ,difficulty , tags, visibleTestCases, hiddenTestCases, starterCode, referenceSolution, problemCreator, constraints } = req.body;
    try{
        if(!id){
            return res.status(400).send("send id");
        }
        const dsaProblem = await Problem.findById(id);
        if(!dsaProblem){
            return res.status(404).send("Problem doesnot exists");
        }
        for(const {language,completeCode} of referenceSolution){
            const languageId = getLanguageById(language);

            const submissions = visibleTestCases.map((testcase)=>({
                source_code:completeCode,
                language_id:languageId,
                stdin:testcase.input,
                expected_output:testcase.output
            }));

            //by submitBatch,we send our code to judge0 and it sends token for each testcase
            const submitResult = await submitBatch(submissions);
            
            //by submitResult.map we take out each token sepearatly in an array
            const resultToken = submitResult.map((value)=> value.token);

            //we again hit judge0 with tokens to get status code 
            const testResult = await submitToken(resultToken);

            for (const test of testResult) {
                console.log(test);

                if (test.status_id != 3) {
                    return res.status(400).json(test);
                }
            }
        }

        const newProblem = await Problem.findByIdAndUpdate(id, {...req.body} , {runValidators:true , new:true});

        res.status(200).send(newProblem);
    }catch(err){
        res.status(400).send("some error occurred: "+err.message);
    }
}
const deleteProblem = async (req,res) => {
    const { id } = req.params;
    try{
        if(!id){
            return res.status(400).send("send Id");
        }
        const dsaProblem = await Problem.findByIdAndDelete(id);
        if(!dsaProblem){
            return res.status(404).send("No such problems exist");
        }
        res.status(200).send("Problem deleted successfully");
    }catch(err){
        res.status(400).send("some error occured: "+err.message);
    }
}
const fetchProblemById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).send("send Id");
        }

        // hidden test cases go to admins only (the Update page edits them)
        const fields = "_id title description difficulty tags visibleTestCases starterCode referenceSolution constraints";
        const isAdmin = req.result?.role === "admin";

        const dsaProblem = await Problem.findById(id)
            .select(isAdmin ? fields + " hiddenTestCases" : fields);

        if (!dsaProblem) {
            return res.status(404).send("No such problems exist");
        }

        const video = await SolutionVideo.findOne({ problemId: id });

        // Convert mongoose document to normal JS object
        const problem = dsaProblem.toObject();

        if (video) {
            problem.secureUrl = video.secureUrl;
            problem.thumbnailUrl = video.thumbnailUrl;
            problem.duration = video.duration;
            problem.videoSource = video.source || "cloudinary";
            problem.youtubeId = video.youtubeId;
        }

        return res.status(200).json(problem);

    } catch (err) {
        console.error("FETCH PROBLEM ERROR:", err);
        return res.status(500).send("Error: " + err.message);
    }
};
const fetchAllProblem = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const requestedLimit = Number(req.query.limit) || 5;
        const limit = Math.min(requestedLimit, 100);

        // Filters apply to the whole problem bank, before pagination.
        // ?difficulty=easy|medium|hard  ?tag=<tag>  ?status=solved
        const query = {};
        const { difficulty, tag, status } = req.query;

        const difficulties = Problem.schema.path("difficulty").enumValues;
        if (difficulty && difficulty !== "all") {
            if (!difficulties.includes(difficulty)) {
                return res.status(400).send("Invalid difficulty");
            }
            query.difficulty = difficulty;
        }

        const tags = Problem.schema.path("tags").embeddedSchemaType.enumValues;
        if (tag && tag !== "all") {
            if (!tags.includes(tag)) {
                return res.status(400).send("Invalid tag");
            }
            query.tags = tag; // matches problems whose tags array contains it
        }

        if (status === "solved") {
            query._id = { $in: req.result.problemSolved };
        }

        const totalProblems = await Problem.countDocuments(query);

        const dsaProblems = await Problem.find(query)
            .select("_id title difficulty tags")
            .skip((page - 1) * limit)
            .limit(limit);

        return res.status(200).json({
            page,
            limit,
            totalProblems,
            totalPages: Math.ceil(totalProblems / limit),
            problems: dsaProblems
        });

    } catch (err) {
        return res.status(400).send(
            "Some error occurred: " + err.message
        );
    }
};
const solvedProblem = async (req,res) => {
    try{
        const userId = req.result._id;
        const user = await User.findById(userId).populate({
            path:"problemSolved",
            select:"_id tags difficulty title"
        });
        // const count = req.result.problemSolved.length;
        res.status(200).send(user.problemSolved);
    }catch(err){
        res.status(400).send("some error occurred: "+ err.message);
    }
}
const submissionHistory = async (req,res) => {
    try{
        const userId = req.result._id;
        const problemId = req.params.pId;
        // const ans = await Problem.find({userId,problemId});
        const ans = await Submission.find({ userId, problemId });
        if(ans.length == 0){
            return res.status(200).send("No Submissions Found");
        }
        res.status(200).send(ans);
    }catch(err){
        res.status(500).send("some server side error: "+ err.message);
    }
}

module.exports = { createProblem , updateProblem , deleteProblem , fetchProblemById , fetchAllProblem , solvedProblem , submissionHistory };