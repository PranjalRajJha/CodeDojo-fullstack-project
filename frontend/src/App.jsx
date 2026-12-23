
import { Routes, Route, Navigate } from "react-router";
import Homepage from './pages/Homepage';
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
import AdminLayout from "./components/AdminLayout";



function App() {
  const {isAuthenticated , user , authChecked} = useSelector((state)=>state.auth);
  const dispatch = useDispatch();

  useEffect(()=>{
    dispatch(checkAuth());
  },[dispatch])

  // Only for the first session check. Showing this during login/signup would
  // unmount the form, wiping what was typed and hiding the error.
  if(!authChecked){
    return(
      <div className="min-h-screen flex items-center justify-center bg-base-200">
      <span className='loading loading-spinner loading-md text-primary'></span>
      </div>
    )
  }
  const isAdmin = isAuthenticated && user?.role === "admin";
  const admin = (page) => (isAdmin ? <AdminLayout>{page}</AdminLayout> : <Navigate to="/" replace />);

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

    <Route path="/admin" element={admin(<Admin />)} />

    <Route path="/admin/create" element={admin(<AdminPanel />)}>
    </Route>

    <Route path="/admin/delete" element={admin(<AdminDelete />)}>
    </Route>

    <Route path="/admin/video" element={admin(<AdminVideo />)}>
    </Route>

    <Route path="/admin/upload/:problemId" element={admin(<AdminUpload />)}>
    </Route>

    <Route path="/admin/update" element={admin(<AdminUpdate />)}>
    </Route>
    
    <Route path="/admin/update/:id" element={admin(<AdminUpdate />)}/>

    <Route path="/problem/:problemId" element={isAuthenticated ? <ProblemPage/> : <Navigate to="/login" replace />}>
    </Route>


</Routes>
);
}

export default App;
