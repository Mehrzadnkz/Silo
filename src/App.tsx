import { Routes, Route } from "react-router-dom";
import Not_Found from "./pages/404/NotFound";

const App = () => {
  return (
    <>
      <Routes>
        <Route
          path="/"
          element={}
        />
        <Route path="*" element={<Not_Found />} />
      </Routes>
    </>
  );
};

export default App;
