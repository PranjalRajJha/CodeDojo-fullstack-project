import './App.css';
import { Routes, Route } from "react-router";
import Homepage from './pages/HomePage';
import Login from './pages/Login';
import Signup from './pages/Signup';


function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<Homepage></Homepage>}></Route>
        <Route path="/signup" element={<Signup></Signup>}></Route>
        <Route path="/login" element={<Login></Login>}></Route>
      </Routes>
    </>
  )
}

export default App;
