import { Routes, Route } from "react-router-dom";
import Home from "./Pages/Home";
import Not_Found from "./Pages/NotFound";

const App = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<Not_Found />} />
      </Routes>
    </>
  );
};

export default App;
