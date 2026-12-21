//used for controllers/userProblem/createProblem
const axios = require('axios');

// Judge0 endpoint. Default: RapidAPI's Judge0 CE (needs JUDGE0_API_KEY + a subscription).
// For a self-hosted or other Judge0 instance set JUDGE0_URL, e.g. https://ce.judge0.com
const JUDGE0_URL = (process.env.JUDGE0_URL || 'https://judge0-ce.p.rapidapi.com').replace(/\/$/, '');
const judge0Headers = () => {
    const headers = { 'Content-Type': 'application/json' };
    if (JUDGE0_URL.includes('rapidapi.com')) {
        headers['x-rapidapi-key'] = process.env.JUDGE0_API_KEY;
        headers['x-rapidapi-host'] = new URL(JUDGE0_URL).host;
    }
    return headers;
};
const judge0Error = (err) => {
    const status = err.response?.status;
    const detail = err.response?.data?.message || err.message;
    console.log('JUDGE0 ERROR:', status, JSON.stringify(err.response?.data));
    if (status === 403) return new Error('Code runner unavailable: Judge0 API key is not subscribed (' + detail + ')');
    if (status === 429) return new Error('Code runner daily limit reached, try again later');
    return new Error('Code runner error: ' + detail);
};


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
  url: JUDGE0_URL + '/submissions/batch',
  params: {
    base64_encoded: 'false'
  },
  headers: judge0Headers(),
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
    throw judge0Error(err);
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
  url: JUDGE0_URL + '/submissions/batch',
  params: {
    tokens: resultToken.join(","),
    base64_encoded: 'false',
    fields: '*'
  },
  headers: judge0Headers()
};

async function fetchData() {
	try {
		const response = await axios.request(options);
        return response.data;
	}catch (err) {
    throw judge0Error(err);
}
}

//loop runs until the if condition satisfied
    // give up after ~60s so a stuck Judge0 job can't hang the request forever
    for(let attempt = 0; attempt < 60; attempt++){
        const result =  await fetchData();

        //status code 1= in queue 2=code executing after statuscode 3 theres clarity of code accepted or error thrown
        const isResultObtained = result.submissions.every((res)=>res.status_id>2);
        if(isResultObtained){
            return result.submissions;
        }
        await waiting(1000);
    }
    throw new Error("Judge0 timed out while waiting for results");
}

module.exports = {getLanguageById , submitBatch, submitToken };