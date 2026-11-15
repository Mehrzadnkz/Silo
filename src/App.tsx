import { Routes, Route } from "react-router-dom";
import Home from "./Pages/Home";
import Not_Found from "./Pages/NotFound";
// import Login from "./Pages/Login";
import Register from "./Pages/Register";

const App = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* <Route path="/login" element={<Login />} /> */}
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Not_Found />} />
      </Routes>
    </>
  );
};

export default App;
