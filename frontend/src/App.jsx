
import { Routes, Route, Navigate } from "react-router";
import Homepage from './pages/HomePage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { checkAuth } from './authSlice';
import { useDispatch,useSelector } from 'react-redux';
import { useEffect } from 'react';
import AdminPanel from "./pages/AdminPanel";



function App() {
  const {isAuthenticated , user ,loading} = useSelector((state)=>state.auth);
  const dispatch = useDispatch();

  useEffect(()=>{
    dispatch(checkAuth());
  },[dispatch])

  if(loading){
    return(
      <div className="min-h-screen flex items-center justify-center">
      <span className='loading loading-spinner loading-lg'></span>
      </div>
    )
  }

  return (
    <>
    {/* ternary operator used , if auth token present go to homepage else to respective page */}
      <Routes>
        <Route path="/" element={isAuthenticated ? <Homepage/> : <Navigate to="/signup"/>}>
        </Route>

        <Route path="/signup" element={isAuthenticated?<Navigate to="/"
        />:<Signup/>}>
        </Route>

        <Route path="/login" element={isAuthenticated?<Navigate to="/"
        />:<Login/>}>
        </Route>

        <Route path="/admin" element = {user?.role === "admin" ? <AdminPanel/> : <Navigate to="/" replace /> } >
        </Route>

      </Routes>
    </>
  )
}

export default App;
