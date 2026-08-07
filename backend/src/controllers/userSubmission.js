const Problem = require("../models/problem");
const Submission = require("../models/submission");
const User = require("../models/user");
const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");
const submittedCode = async (req,res) => {
    try{
        const userId = req.result._id;
        const problemId = req.params.id;
        const { code , language } = req.body;
        if(!userId || !problemId || !code || !language){
            return res.status(400).send("some field missing");
        }
        const problems = await Problem.findById(problemId);
        if (!problems) {
        return res.status(404).send("Problem not found");
        }

console.log(problems.hiddenTestcases);

        //creating basic submission of user first in db. after judge0 checking and confirming code we will store final submission of user 
        const submittedResult = await Submission.create({
            userId,
            problemId,
            code,
            language,
            testCasesPassed:0,
            status:'pending',
            testCasesTotal:problems.hiddenTestCases.length
        });
        //now submitting code to judge0
        const languageId = getLanguageById(language);
        const submissions = problems.hiddenTestCases.map((testcase)=>({
                source_code:code,
                language_id:languageId,
                stdin:testcase.input,
                expected_output:testcase.output
            }));
        //submitting result w all testcase in batch, getting token for each lang,submitting token to api again after some time and getting results
        const submitResult = await submitBatch(submissions);
        const resultToken = submitResult.map((value)=> value.token);
        const testResult = await submitToken(resultToken);

            //initialize variables
        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let errorMessage = null;
        let status = 'accepted';
        for(const test of testResult){
            if(test.status.id==3){
                testCasesPassed++;
                runtime += parseFloat(test.time);
                memory = Math.max(memory,test.memory);
            }
            else{
                if(test.status.id==4){
                    status = 'error';
                    errorMessage = test.stderr;
                }else{
                    status = 'wrong';
                    errorMessage = test.stderr;
                }

            }

        }
        //now store the result in db
        submittedResult.testCasesPassed= testCasesPassed;
        submittedResult.runtime= runtime;
        submittedResult.status= status;
        submittedResult.errorMessage= errorMessage;
        submittedResult.memory= memory;
        await submittedResult.save();

        //check weather the user has already solved a perticular ques.
        //inserting problemId in userSchema's problem solved, if it isnt present there
        if(!req.result.problemSolved.includes(problemId)){
            req.result.problemSolved.push(problemId);
            await req.result.save();
        }

        res.status(200).send(submittedResult);


    }
    catch (err) {
        console.error(err.stack);
        return res.status(400).send(err.message);
    }
}

const runCode = async (req,res) => {
    try{
        const userId = req.result._id;
        const problemId = req.params.id;
        const { code , language } = req.body;
        if(!userId || !problemId || !code || !language){
            return res.status(400).send("some field missing");
        }
        const problems = await Problem.findById(problemId);
        if (!problems) {
        return res.status(404).send("Problem not found");
        }

console.log(problems.hiddenTestcases);

  
        const languageId = getLanguageById(language);
        const submissions = problems.visibleTestCases.map((testcase)=>({
                source_code:code,
                language_id:languageId,
                stdin:testcase.input,
                expected_output:testcase.output
            }));
        //submitting result w all testcase in batch, getting token for each lang,submitting token to api again after some time and getting results
        const submitResult = await submitBatch(submissions);
        const resultToken = submitResult.map((value)=> value.token);
        const testResult = await submitToken(resultToken);

        res.status(200).send(testResult);


    }
    catch (err) {
        console.error(err.stack);
        return res.status(400).send(err.message);
    }
}
module.exports = {submittedCode , runCode}