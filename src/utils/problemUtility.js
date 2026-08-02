//used for controllers/userProblem/createProblem

const getLanguageById = (lang) =>{
    const language = {
        cpp: 105,
        java: 91,
        javascript: 102,
        python: 109,
        c: 103
    }
    return language[lang.toLowerCase()];
};

const submitBatch = async (submissions) =>{

}

module.exports = {getLanguageById , submitBatch};