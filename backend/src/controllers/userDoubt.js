const { GoogleGenAI } = require("@google/genai");


const solveDoubt = async (req,res) => {
    const ai = new GoogleGenAI({apiKey : process.env.GEMINI_API_KEY});
    try{
        const {message,problemTitle,description,starterCode,testCases} = req.body;

        if (!message) {
            return res.status(400).json({
                message: "Please provide a question"
            });
        }
            const interaction = await ai.interactions.create({
            model: "gemini-3.6-flash",
            input: message,
            
                system_instruction : `You are a coding instructor specialized to solve users doubt on data structure and algoritms , dont answer anything except users coding doubt
                Current Problem Context: 
                Problem Title: ${problemTitle},
                Problem Description: ${description}
                Problem testcases: ${testCases}
                Problem starter code: ${starterCode}`
            
    })
    res.status(200).json({message: interaction.output_text})
    
    }catch(err){
        res.status(500).json({
        message: "Failed to get response from AI"
        });
    }
}

module.exports = { solveDoubt }