import './App.css';
import { Routes, Route, Navigate } from "react-router";
import Homepage from './pages/HomePage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { checkAuth } from './authSlice';
import { useDispatch,useSelector } from 'react-redux';
import { useEffect } from 'react';




function App() {
  const {isAuthenticated} = useSelector((state)=>state.auth);
  const dispatch = useDispatch();

  useEffect(()=>{
    dispatch(checkAuth());
  },[dispatch])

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

      </Routes>
    </>
  )
}

export default App;
