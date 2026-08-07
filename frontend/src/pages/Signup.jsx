// import { useEffect , useState } from "react";

// export default function Signup(){
//     const [name,setName] = useState("");
//     const [email,setEmail] = useState("");
//     const [password,setPassword] = useState("");
//     const handleSubmit = (e) => {
//         //run validation on fields , send to backend via axios call
//         e.preventDefault();
//         console.log(name,email,password);
//     }

//     return(
//         <>
//         <form onSubmit={handleSubmit} className="flex flex-col justify-center items-center min-h-screen gap-y-2">
//             <input type="text" value={name} placeholder="Enter Your Firstname" onChange={(e)=>setName(e.target.value)}></input>
//             <input type="email" value={email} placeholder="Enter Your EmailId" onChange={(e)=>setEmail(e.target.value)}></input>
//             <input type="password" value={password} placeholder="Enter Your Password" onChange={(e)=>setPassword(e.target.value)}></input>
//             <button type="submit">Submit</button>
//         </form>
//         </>
//     )
// }

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from "zod";

//schema validation for signup form
const signupSchema = z.object({
    firstName:z.string().min(3,"Name too short").max(20,"Name too large"),
    lastName:z.string(),
    emailId:z.string().email("invalid emailId"),
    password:z.string().min(8,"Min 8 length pass required")
})
export default function Signup(){
    const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({resolver:zodResolver(signupSchema)});

    return(
        <>
        <form onSubmit={handleSubmit((data) => console.log(data))}>
            <input {...register('firstName',{ required: true })} placeholder='Enter Your Name' />
            <input {...register('lastName')} placeholder='Enter Your last name' />
            <input {...register('emailId',{ required: true })} placeholder='Enter Your emailId' />
            <input {...register('password',{ required: true })} placeholder='Enter Your password' type='password' />
            {errors.firstName && <p>first name is required.</p>}
            {errors.emailId && <p>email id is required.</p>}
            {errors.password && <p>Password is required.</p>}
            <button type='submit' className='btn btn-lg'>Submit</button>
        </form>
        </>
    )
}