import { Routes, Route } from "react-router-dom";
import LandingPage from "./Home/LandingPage";
import Login from "./Home/Login";
import Signup from "./Home/Signup";
//SuperAdmin
import SuperAdminLayout from "./SuperAdmin/SuperAdminLayout";
import SuperAdminDashboard from "./SuperAdmin/SuperAdminDashboard";
import UserManagement from "./SuperAdmin/UserManagement";
import SuperAdminNotifications from "./SuperAdmin/SuperAdminNotifications";
import SuperAdminBookings from "./SuperAdmin/SuperAdminBookings";
//StudioAdmin
import StudioAdminLayout from "./StudioAdmin/StudioAdminLayout";
import StudioAdminDashboard from "./StudioAdmin/StudioAdminDashboard";
import MyClasses from "./StudioAdmin/MyClasses";
import StudioBookings from "./StudioAdmin/StudioBookings";
import WeatherReport from "./StudioAdmin/WeatherReport";
import StudioNotifications from "./StudioAdmin/StudioNotifications";
import StudioProfile from "./StudioAdmin/StudioProfile";
//User
import UserLayout from "./Users/UserLayout";
import UserDashboard from "./Users/UserDashboard";
import BrowseClasses from "./Users/BrowseClasses";
import MyBookings from "./Users/MyBookings";
import UserNotifications from "./Users/UserNotifications";
import Shopping from "./Users/Shopping";
import UserWeather from "./Users/UserWeather";
import UserProfile from "./Users/UserProfile";


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<SuperAdminLayout />}>
        <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
        <Route path="/superadmin/users" element={<UserManagement />} />
        <Route path="/superadmin/bookings" element={<SuperAdminBookings />} />
        <Route path="/superadmin/notifications" element={<SuperAdminNotifications />} />
      </Route>

      {/* ── STUDIO ADMIN ── */}
      <Route element={<StudioAdminLayout />}>
        <Route path="/admin/dashboard" element={<StudioAdminDashboard />} />
        <Route path="/admin/classes" element={<MyClasses />} />
        <Route path="/admin/bookings" element={<StudioBookings />} />
        <Route path="/admin/weather" element={<WeatherReport />} />
        <Route path="/admin/notifications" element={<StudioNotifications />} />
        <Route path="/admin/profile" element={<StudioProfile />} />
      </Route>

      <Route element={<UserLayout />}>
        <Route path="/user/dashboard" element={<UserDashboard />} />
        <Route path="/user/classes" element={<BrowseClasses />} />
        <Route path="/user/bookings" element={<MyBookings />} />
        <Route path="/user/notifications" element={<UserNotifications />} />
        <Route path="/user/shopping" element={<Shopping />} />
        <Route path="/user/weather" element={<UserWeather />} />
        <Route path="/user/profile" element={<UserProfile />} />
      </Route>
    </Routes>
  );
}