//functions used in routes/problemCreation.js are stored here.
const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");
const Problem = require("../models/problem");

const createProblem = async (req,res) => {
    
    const { title ,description ,difficulty , tags, visibleTestCases, hiddenTestCases, starterCode, referenceSolution, problemCreator, constraints } = req.body;
    try{
        // source_code,language_id,stdin ,expectedoutput (sent to judge0 api)

        // this for loop code checks code of each lang and then moves to other, for ex: run code for c++ if everything ok move to js and then so on till all languages completed
        for({language,completeCode} of referenceSolution){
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

module.exports = createProblem;