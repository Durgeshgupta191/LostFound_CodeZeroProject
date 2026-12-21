import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Explore from './pages/Explore.jsx';
import ReportForm from './pages/ReportForm.jsx';
import ItemDetails from './pages/ItemDetails.jsx';
import Matches from './pages/Matches.jsx';
import MyReports from './pages/MyReports.jsx';
import Claims from './pages/Claims.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage />} />
      <Route element={<AppLayout />}>
        <Route path="/explore" element={<Explore />} />
        <Route path="/items/:id" element={<ItemDetails />} />
      </Route>
      <Route element={<Protected><AppLayout /></Protected>}>
        <Route path="/report" element={<ReportForm />} />
        <Route path="/reports/:id/edit" element={<ReportForm />} />
        <Route path="/matches" element={<Matches />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/claims" element={<Claims />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
