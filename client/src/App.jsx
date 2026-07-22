import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginLanding from './pages/LoginLanding';
import LoginForm from './components/LoginForm';
import Layout from './pages/Layout';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Appointments from './pages/Appointments';
import Cancellations from './pages/Cancellations';
import Invoices from './pages/Invoices';
import Settings from './pages/Settings';
import PrintPayslip from './pages/PrintPayslip';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster />
        <Routes>
          <Route path="/login" element={<LoginLanding />} />
          <Route path="/login/admin" element={<LoginForm role="admin" title="Clinic Admin" subtitle="Sign in to manage the clinic" />} />
          <Route path="/login/patient" element={<LoginForm role="patient" title="Patient Portal" subtitle="Sign in to access your medical records" />} />

          {/* Routes available to any authenticated user (ADMIN or PATIENT) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/appointments" element={<Appointments />} />
              <Route path="/cancellations" element={<Cancellations />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/print/payslips/:id" element={<PrintPayslip />} />
            </Route>
          </Route>

          {/* ADMIN-only routes: patient management and clinic settings */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route element={<Layout />}>
              <Route path="/patients" element={<Patients />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
