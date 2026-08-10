//used for controllers/userProblem/createProblem
const axios = require('axios');


const getLanguageById = (lang) =>{
    const language = {
        cpp: 105,
        "c++": 105,
        java: 91,
        javascript: 102,
        python: 109,
    }
    return language[lang.toLowerCase()];
};

const submitBatch = async (submissions) =>{

const options = {
  method: 'POST',
  url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
  params: {
    base64_encoded: 'false'
  },
  headers: {
    'x-rapidapi-key': process.env.JUDGE0_API_KEY,
    'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
    'Content-Type': 'application/json'
  },
  data: {
    submissions
  }
};

async function fetchData() {
	try {
		const response = await axios.request(options);
        return response.data;
		// console.log(response.data);
	}catch (err) {
    console.log(
        "JUDGE0 ERROR:",
        JSON.stringify(err.response?.data, null, 2)
    );

    throw err;
}
}

return await fetchData();
}

const waiting = (timer) => {
    return new Promise(resolve => {
        setTimeout(resolve, timer);
    });
};

const submitToken = async (resultToken) =>{

const options = {
  method: 'GET',
  url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
  params: {
    tokens: resultToken.join(","),
    base64_encoded: 'false',
    fields: '*'
  },
  headers: {
    'x-rapidapi-key': process.env.JUDGE0_API_KEY,
    'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
    'Content-Type': 'application/json'
  }
};

async function fetchData() {
	try {
		const response = await axios.request(options);
		console.log(response.data);
        return response.data;
	}catch (err) {
    console.log(
        "JUDGE0 ERROR:",
        JSON.stringify(err.response?.data, null, 2)
    );

    throw err;
}
}

//loop runs until the if condition satisfied
    while(true){
        const result =  await fetchData();

        //status code 1= in queue 2=code executing after statuscode 3 theres clarity of code accepted or error thrown
        const isResultObtained = result.submissions.every((res)=>res.status_id>2);
        if(isResultObtained){
            return result.submissions;
        }
        await waiting(1000);
    }
}

module.exports = {getLanguageById , submitBatch, submitToken };