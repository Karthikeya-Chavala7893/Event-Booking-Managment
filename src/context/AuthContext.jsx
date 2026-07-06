import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

/** Wraps a promise with a timeout — resolves null on expiry */
const withTimeout = (promise, ms = 8000) =>
  Promise.race([
    promise.then((v) => ({ result: v, timedOut: false })),
    new Promise((res) =>
      setTimeout(() => res({ result: null, timedOut: true }), ms)
    ),
  ]);

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [slowLoad, setSlowLoad] = useState(false);
  const isManualLogin = useRef(false);

  // ── On mount: restore session ──────────────────────────────
  useEffect(() => {
    // Show slow-load warning after 4 seconds
    const slowTimer = setTimeout(() => setSlowLoad(true), 4000);

    const init = async () => {
      const { result, timedOut } = await withTimeout(
        supabase.auth.getSession()
      );

      clearTimeout(slowTimer);

      if (!timedOut && result?.data?.session?.user) {
        const authUser = result.data.session.user;
        await fetchAndSetUser(authUser);
      }

      setLoading(false);
      setSlowLoad(false);
    };

    init();

    // Listen for auth state changes (e.g. token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        // Skip if this was triggered by a manual login — already handled
        if (isManualLogin.current) return;
        if (session?.user) {
          await fetchAndSetUser(session.user);
        } else {
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // ── Fetch profile and build user object ────────────────────
  const fetchAndSetUser = async (authUser) => {
    const { result, timedOut } = await withTimeout(
      supabase.from('profiles').select('*').eq('id', authUser.id).single()
    );

    const profile = (!timedOut && result?.data) ? result.data : null;

    setUser({
      id:         authUser.id,
      name:       profile?.name       || authUser.email,
      email:      authUser.email,
      role:       profile?.role       || 'student',
      department: profile?.department || '',
      avatar:     getInitials(profile?.name || authUser.email),
      avatar_url: profile?.avatar_url || null,
    });
  };

  // ── login(): called after OTP verified or signIn success ──
  const login = (userData) => {
    isManualLogin.current = true;
    setUser(userData);
    setTimeout(() => { isManualLogin.current = false; }, 1000);

    if (userData.role === 'faculty') {
      navigate('/faculty');
    } else {
      navigate('/explore');
    }
  };

  // ── logout() ───────────────────────────────────────────────
  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, slowLoad, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};

// ── Helper ─────────────────────────────────────────────────
function getInitials(name = '') {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
