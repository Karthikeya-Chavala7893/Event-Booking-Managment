import { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Chatbot from './components/Chatbot/Chatbot';
import PaymentModal from './components/PaymentModal/PaymentModal';
import './App.css';

// Page imports
import LoginPage from './pages/LoginPage/LoginPage';
import ExplorePage from './pages/ExplorePage/ExplorePage';
import EventDetailPage from './pages/EventDetailPage/EventDetailPage';
import BookTicketsPage from './pages/BookTicketsPage/BookTicketsPage';
import BookingConfirmedPage from './pages/BookingConfirmedPage/BookingConfirmedPage';
import MyTicketsPage from './pages/MyTicketsPage/MyTicketsPage';
import FacultyDashboardPage from './pages/FacultyDashboardPage/FacultyDashboardPage';

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, slowLoad } = useAuth();
  const [lastBooking, setLastBooking] = useState(null);

  const handleConfirmBooking = (bookingData) => {
    setLastBooking(bookingData);
    navigate('/booking-confirmed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  // ── Loading screen ─────────────────────────────────────────
  if (loading) {
    return (
      <div className="app-loading">
        <div className="app-loading__spinner" />
        <p className="app-loading__text">Loading CampusEvents…</p>
        {slowLoad && (
          <div className="app-loading__warning">
            <span>⚠️</span>
            <p>Taking longer than usual. The server may be waking up.</p>
            <button
              className="app-loading__retry"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}
      </div>
    );
  }

  // Determine layout visibility
  const isLoginPage      = location.pathname === '/login';
  const isConfirmedPage  = location.pathname === '/booking-confirmed';
  const showNavbar       = !isLoginPage;
  const showFooter       = !isLoginPage && !isConfirmedPage;

  return (
    <div className="app">
      {showNavbar && <Navbar user={user} />}

      <main className="app__main">
        <Routes>
          {/* Login — redirect to /explore if already logged in */}
          <Route
            path="/login"
            element={user ? <Navigate to={user.role === 'faculty' ? '/faculty' : '/explore'} replace /> : <LoginPage />}
          />

          {/* Student pages — protected */}
          <Route path="/explore" element={
            <ProtectedRoute><ExplorePage /></ProtectedRoute>
          } />
          <Route path="/events/:id" element={
            <ProtectedRoute><EventDetailPage /></ProtectedRoute>
          } />
          <Route path="/book/:id" element={
            <ProtectedRoute>
              <BookTicketsPage onConfirm={handleConfirmBooking} />
            </ProtectedRoute>
          } />
          <Route path="/booking-confirmed" element={
            <ProtectedRoute>
              <BookingConfirmedPage booking={lastBooking} />
            </ProtectedRoute>
          } />
          <Route path="/my-tickets" element={
            <ProtectedRoute><MyTicketsPage /></ProtectedRoute>
          } />

          {/* Faculty page — protected + role check */}
          <Route path="/faculty" element={
            <ProtectedRoute requiredRole="faculty">
              <FacultyDashboardPage />
            </ProtectedRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to={user ? '/explore' : '/login'} replace />} />
        </Routes>
      </main>

      {showFooter && <Footer />}

      {/* Chatbot — visible on all pages except login */}
      {!isLoginPage && user && <Chatbot />}

      {/* Payment Modal — always mounted, listens for custom events */}
      <PaymentModal />
    </div>
  );
}

export default App;
