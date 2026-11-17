import { Routes, Route } from "react-router-dom";
import Home from "./Pages/Home";
import Not_Found from "./Pages/NotFound";
// import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Privacy from "./Pages/Privacy";
import Terms from "./Pages/Terms";

const App = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* <Route path="/login" element={<Login />} /> */}
        <Route path="/register" element={<Register />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<Not_Found />} />
      </Routes>
    </>
  );
};

export default App;
