
import { Routes, Route, Navigate } from "react-router";
import Homepage from './pages/HomePage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { checkAuth } from './authSlice';
import { useDispatch,useSelector } from 'react-redux';
import { useEffect } from 'react';
import AdminPanel from "./components/AdminPanel";
import ProblemPage from "./pages/ProblemPage";
import Admin from "./pages/Admin";
import AdminDelete from "./components/AdminDelete";
import AdminVideo from "./components/AdminVideo";
import AdminUpload from "./components/AdminUpload";
import AdminUpdate from "./components/AdminUpdate";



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
  console.log({
    isAuthenticated,
    user,
    role: user?.role,
    loading
});

return(
<Routes>
    <Route
        path="/"
        element={
            isAuthenticated
                ? <Homepage />
                : <Navigate to="/login" replace />
        }
    />

    <Route
        path="/signup"
        element={
            isAuthenticated
                ? <Navigate to="/" replace />
                : <Signup />
        }
    />

    <Route
        path="/login"
        element={
            isAuthenticated
                ? <Navigate to="/" replace />
                : <Login />
        }
    />

    <Route path="/admin" element={ isAuthenticated && user?.role === "admin"
        ? <Admin /> : <Navigate to="/" replace />}
    />

    <Route path="/admin/create" element={isAuthenticated && user?.role === "admin" ? <AdminPanel /> : <Navigate to="/" replace />}>
    </Route>

    <Route path="/admin/delete" element={isAuthenticated && user?.role === "admin" ? <AdminDelete /> : <Navigate to="/" replace />}>
    </Route>

    <Route path="/admin/video" element={isAuthenticated && user?.role === "admin" ? <AdminVideo /> : <Navigate to="/" replace />}>
    </Route>

    <Route path="/admin/upload/:problemId" element={isAuthenticated && user?.role === "admin" ? <AdminUpload /> : <Navigate to="/" replace />}>
    </Route>

    <Route path="/admin/update" element={isAuthenticated && user?.role === "admin" ? <AdminUpdate /> : <Navigate to="/" replace />}>
    </Route>
    
    <Route path="/admin/update/:id" element={<AdminUpdate />}/>

    <Route path="/problem/:problemId" element={<ProblemPage/>}>
    </Route>


</Routes>
);
}

export default App;
