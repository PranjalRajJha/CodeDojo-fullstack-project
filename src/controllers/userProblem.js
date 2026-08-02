//functions used in routes/problemCreation.js are stored here.
const {getLanguageById,submitBatch} = require("../utils/problemUtility");

const createProblem = async (req,res) => {
    
    const { title ,description ,difficulty , tags, visibleTestCases, hiddenTestCases, starterCode, referenceSolution, problemCreator, constraints } = req.body;
    try{
        // source_code,language_id,stdin ,expectedoutput (sent to judge0 api)
        for({language,completeCode} of referenceSolution){
            const languageId = getLanguageById(language);

            const submissions = visibleTestCases.map((input,output)=>({
                source_code:completeCode,
                language_id:languageId,
                stdin:input,
                expected_output:output
            }))
            const submitResult = await submitBatch(submissions)
        }
        
    }catch(err){

    }
}