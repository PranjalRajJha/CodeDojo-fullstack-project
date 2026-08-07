import { useEffect , useState } from "react";

export default function Signup(){
    const [name,setName] = useState("");
    const [email,setEmail] = useState("");
    const [password,setPassword] = useState("");
    const handleSubmit = (e) => {
        //run validation on fields , send to backend via axios call
        e.preventDefault();
        console.log(name,email,password);
    }

    return(
        <>
        <form onSubmit={handleSubmit} className="flex flex-col justify-center">
            <input type="text" value={name} placeholder="Enter Your Firstname" onChange={(e)=>setName(e.target.value)}></input>
            <input type="email" value={email} placeholder="Enter Your EmailId" onChange={(e)=>setEmail(e.target.value)}></input>
            <input type="password" value={password} placeholder="Enter Your Password" onChange={(e)=>setPassword(e.target.value)}></input>
            <button type="submit">Submit</button>
        </form>
        </>
    )
}