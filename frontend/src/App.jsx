import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Venues from './pages/Venues';
import EventRequest from './pages/EventRequest';
import MyEvents from './pages/MyEvents';
import TaskBoard from './pages/TaskBoard';
import AdminManagement from './pages/AdminManagement';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>

          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route path="dashboard" element={<Dashboard />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="venues" element={<Venues />} />

          {/* Admin only */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="admin" element={<AdminManagement />} />
          </Route>

          {/* Coordinator only */}
          <Route element={<ProtectedRoute allowedRoles={['coordinator']} />}>
            <Route path="event-request" element={<EventRequest />} />
            <Route path="my-events" element={<MyEvents />} />
          </Route>

          {/* Coordinator and Volunteer */}
          <Route element={<ProtectedRoute allowedRoles={['coordinator', 'volunteer']} />}>
            <Route path="tasks" element={<TaskBoard />} />
          </Route>

        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}