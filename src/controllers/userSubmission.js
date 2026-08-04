const Problem = require("../models/problem");

const submittedCode = async (req,res) => {
    try{
        const userId = req.result._id;
        const problemId = req.params.id;
        const { code , language } = req.body;
        if(!userId || problemId || code || language){
            res.status(400).send("some field missing");
        }
        const problems = await Problem.findById(problemId);
    }
    catch(err){}
}
module.exports = {submittedCode}