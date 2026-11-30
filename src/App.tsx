// =====================================================================
// App.tsx
// Defines every page (route) of the website.
// AuthProvider wraps everything so any page can know who is logged in.
// =====================================================================
import { Routes, Route } from "react-router-dom";
import { AuthProvider, ProtectedRoute, GuestRoute } from "@/auth";
import Home from "@/Pages/Home";
import Login from "@/auth/pages/Login";
import Register from "@/auth/pages/Register";
import Otp from "@/auth/pages/Otp";
import Dashboard from "@/auth/pages/Dashboard";
import Terms from "@/Pages/Terms";
import Privacy from "@/Pages/Privacy";
import NotFound from "@/Pages/NotFound";

const App = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Public pages: anyone can open them */}
        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />

        {/* Guest-only pages: logged-in users are sent to /dashboard */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/otp" element={<Otp />} />
        </Route>

        {/* Protected pages: only logged-in users, others go to /login */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>

        {/* Any unknown address shows the 404 page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;
