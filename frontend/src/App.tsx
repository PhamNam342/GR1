import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { DashboardLayout } from "./components/DashboardLayout";
import { TripManagement } from "./pages/Trip";
import ProtectedRoute from "./components/ProtectedRoute";
import UserManagement from "./pages/UserManagement";
import { AuthProvider } from "./context/AuthProvider";
import { RoundManagement } from "./pages/rounds";
import { RoundDetail } from "./pages/roundDetail";
import { TripNew } from "./pages/Trip_new";
import { Schedule } from "./pages/Schedule";
import { Toaster } from "sonner";
import { Profile } from "./pages/Profile"
import {Landing} from "./pages/LandingPage"
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="home" element={<Dashboard />} />
            <Route path="trips" element={<TripManagement />} />
            <Route path="trips/new" element={<TripNew />} />
            <Route path="rounds" element={<RoundManagement />} />
            <Route path ="rounds/:roundId" element={<RoundDetail/>}/>
            <Route path="/schedule" element={<Schedule/>}/>
            <Route path="/profile" element={<Profile/>}/>
            <Route
              path="users"
              element={
                <ProtectedRoute allowedRoles={["1"]}>
                  <UserManagement />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
        <Toaster
          position="top-right"
          richColors
          closeButton
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;