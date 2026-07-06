import { useState, useRef } from 'react';
import { DEPARTMENTS } from '../../data/events';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { sendNotification } from '../../services/emailService';
import './LoginPage.css';

// ── Helpers ────────────────────────────────────────────────
/** Generate a random 6-digit OTP */
const generateOtp = () => {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0] % 900000 + 100000);
};

/** Wrap any promise with a timeout — returns { result, timedOut } */
const withTimeout = (promise, ms = 8000) =>
  Promise.race([
    promise.then((v) => ({ result: v, timedOut: false })),
    new Promise((res) =>
      setTimeout(() => res({ result: null, timedOut: true }), ms)
    ),
  ]);

function getInitials(name = '') {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
}

const LoginPage = () => {
  const { login } = useAuth();
  const [activeTab, setActiveTab]   = useState('student');
  const [isSignUp, setIsSignUp]     = useState(false);
  const [loading, setLoading]       = useState(false);
  const [errors, setErrors]         = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // ── Login form ─────────────────────────────────────────────
  const [form, setForm] = useState({ email: '', password: '' });

  // ── Sign-up form ───────────────────────────────────────────
  const [signUpForm, setSignUpForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    role: 'student', department: '',
  });

  // ── OTP state ─────────────────────────────────────────────
  const [showOtp, setShowOtp]               = useState(false);
  const [otpDigits, setOtpDigits]           = useState(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp]     = useState('');
  const [otpLoading, setOtpLoading]         = useState(false);
  const [otpError, setOtpError]             = useState('');
  const [pendingData, setPendingData]       = useState(null); // { email, password, name, role, department, session }
  const otpRefs = useRef([]);

  const departmentOptions = DEPARTMENTS.filter((d) => d !== 'All Departments');

  // ── Validation ─────────────────────────────────────────────
  const validateLogin = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    return e;
  };

  const validateSignUp = () => {
    const e = {};
    if (!signUpForm.fullName.trim()) e.fullName = 'Full name is required';
    if (!signUpForm.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signUpForm.email)) e.email = 'Enter a valid email';
    if (!signUpForm.password) e.password = 'Password is required';
    else if (signUpForm.password.length < 6) e.password = 'Minimum 6 characters';
    if (signUpForm.password !== signUpForm.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!signUpForm.department) e.department = 'Please select a department';
    return e;
  };

  // ── Login handler ──────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    const errs = validateLogin();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      const { result, timedOut } = await withTimeout(
        supabase.auth.signInWithPassword({ email: form.email, password: form.password })
      );

      if (timedOut) {
        setErrors({ general: 'Connection timed out. Check your internet and try again.' });
        setLoading(false);
        return;
      }

      const { data, error } = result;

      if (error) {
        setErrors({ general: error.message });
        setLoading(false);
        return;
      }

      // Fetch profile
      const { result: profRes } = await withTimeout(
        supabase.from('profiles').select('*').eq('id', data.user.id).single()
      );
      const profile = profRes?.data || null;

      const user = {
        id:         data.user.id,
        name:       profile?.name       || data.user.email,
        email:      data.user.email,
        role:       profile?.role       || (activeTab === 'faculty' ? 'faculty' : 'student'),
        department: profile?.department || '',
        avatar:     getInitials(profile?.name || data.user.email),
        avatar_url: profile?.avatar_url || null,
      };

      setLoading(false);
      login(user);
    } catch (err) {
      setErrors({ general: 'An unexpected error occurred. Please try again.' });
      setLoading(false);
    }
  };

  // ── Sign-up handler ────────────────────────────────────────
  const handleSignUp = async (e) => {
    e.preventDefault();
    const errs = validateSignUp();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      const role = activeTab; // 'student' or 'faculty'

      const { result, timedOut } = await withTimeout(
        supabase.auth.signUp({
          email:    signUpForm.email,
          password: signUpForm.password,
          options:  {
            data: {
              name:       signUpForm.fullName,
              role:       role,
              department: signUpForm.department,
            },
          },
        })
      );

      if (timedOut) {
        setErrors({ general: 'Connection timed out. Please try again.' });
        setLoading(false);
        return;
      }

      const { data, error } = result;

      if (error) {
        setErrors({ general: error.message });
        setLoading(false);
        return;
      }

      // Generate OTP and send via EmailJS
      const otp = generateOtp();
      setGeneratedOtp(otp);

      await sendNotification({
        toEmail:   signUpForm.email,
        toName:    signUpForm.fullName,
        eventName: 'CampusEvents Account Verification',
        message:   `Your verification code is: ${otp}\n\nThis code expires in 10 minutes. Do not share it with anyone.`,
      });

      // Store pending data for after OTP
      setPendingData({
        email:      signUpForm.email,
        password:   signUpForm.password,
        name:       signUpForm.fullName,
        role:       role,
        department: signUpForm.department,
        session:    data.session, // may be null if confirm email is ON
      });

      setLoading(false);
      setShowOtp(true);
    } catch (err) {
      setErrors({ general: 'An unexpected error occurred. Please try again.' });
      setLoading(false);
    }
  };

  // ── OTP digit input handler ────────────────────────────────
  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return; // digits only
    const digits = [...otpDigits];
    digits[index] = value;
    setOtpDigits(digits);
    setOtpError('');
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const digits = [...otpDigits];
    for (let i = 0; i < 6; i++) digits[i] = pasted[i] || '';
    setOtpDigits(digits);
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  // ── OTP verify ─────────────────────────────────────────────
  const verifyOtp = async () => {
    const entered = otpDigits.join('');
    if (entered.length < 6) { setOtpError('Please enter all 6 digits.'); return; }

    if (entered !== generatedOtp) {
      setOtpError('Incorrect code. Please try again.');
      setOtpDigits(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
      return;
    }

    setOtpLoading(true);

    try {
      let authUser = null;

      // Method A: use session from signUp() response (when Confirm email = OFF)
      if (pendingData?.session?.access_token) {
        const { result, timedOut } = await withTimeout(
          supabase.auth.setSession({
            access_token:  pendingData.session.access_token,
            refresh_token: pendingData.session.refresh_token,
          })
        );
        if (!timedOut && !result?.error && result?.data?.user) {
          authUser = result.data.user;
        }
      }

      // Method B: signInWithPassword fallback
      if (!authUser) {
        const { result, timedOut } = await withTimeout(
          supabase.auth.signInWithPassword({
            email:    pendingData.email,
            password: pendingData.password,
          })
        );
        if (!timedOut && !result?.error && result?.data?.user) {
          authUser = result.data.user;
        }
      }

      // Method C: getSession fallback
      if (!authUser) {
        const { result, timedOut } = await withTimeout(supabase.auth.getSession());
        if (!timedOut && result?.data?.session?.user) {
          authUser = result.data.session.user;
        }
      }

      if (authUser) {
        // Mark profile as verified in DB
        await supabase
          .from('profiles')
          .update({ verified: true })
          .eq('id', authUser.id);

        // Build user object and auto-login → navigate to dashboard
        const user = {
          id:         authUser.id,
          name:       pendingData?.name       || authUser.email,
          email:      authUser.email,
          role:       pendingData?.role       || 'student',
          department: pendingData?.department || '',
          avatar:     getInitials(pendingData?.name || authUser.email),
          avatar_url: null,
        };

        setOtpLoading(false);
        setShowOtp(false);
        setOtpDigits(['', '', '', '', '', '']);
        setPendingData(null);
        login(user); // ← auto-navigates to /explore or /faculty

      } else {
        // Supabase session unavailable — fallback to manual sign-in
        setOtpLoading(false);
        setShowOtp(false);
        setOtpDigits(['', '', '', '', '', '']);
        setIsSignUp(false);
        setForm({ email: pendingData?.email || '', password: '' });
        setSuccessMsg('✅ Email verified! Please sign in to continue.');
        setPendingData(null);
      }

    } catch (err) {
      setOtpLoading(false);
      setOtpError('Verification failed. Please try again.');
    }
  };

  const handleChange = (field) => (e) => {
    if (isSignUp) setSignUpForm((f) => ({ ...f, [field]: e.target.value }));
    else           setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => { const n = { ...er }; delete n[field]; return n; });
  };

  const switchMode = () => {
    setIsSignUp((v) => !v);
    setErrors({});
    setSuccessMsg('');
    setShowPassword(false);
  };

  // ── OTP SCREEN ─────────────────────────────────────────────
  if (showOtp) {
    return (
      <div className="login-page">
        <div className="login-page__grid">
          <aside className="login-page__hero" aria-hidden="true">
            <div className="login-page__hero-content">
              <div className="login-page__logo">🎓</div>
              <h1 className="login-page__hero-title">CampusEvents</h1>
              <p className="login-page__hero-sub">Academic Portal</p>
              <div className="login-page__hero-divider" />
              <p className="login-page__hero-desc">
                Check your email for the 6-digit verification code we just sent.
              </p>
            </div>
            <div className="login-page__hero-bg" aria-hidden="true">
              <div className="login-page__hero-circle login-page__hero-circle--1" />
              <div className="login-page__hero-circle login-page__hero-circle--2" />
              <div className="login-page__hero-circle login-page__hero-circle--3" />
            </div>
          </aside>

          <main className="login-page__form-panel">
            <div className="login-page__form-wrapper animate-scale-in">
              <div className="login-page__form-header">
                <div style={{ fontSize: 40, marginBottom: 8 }}>📧</div>
                <h2 className="login-page__form-title">Verify Your Email</h2>
                <p className="login-page__form-subtitle">
                  We sent a 6-digit code to <strong>{pendingData?.email}</strong>
                </p>
              </div>

              <div className="otp-boxes">
                {otpDigits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => (otpRefs.current[i] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    className={`otp-box ${otpError ? 'otp-box--error' : ''}`}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    onPaste={handleOtpPaste}
                    autoFocus={i === 0}
                  />
                ))}
              </div>

              {otpError && (
                <p className="otp-error" role="alert">{otpError}</p>
              )}

              <button
                className="btn btn-primary btn-lg login-page__submit"
                onClick={verifyOtp}
                disabled={otpLoading}
                style={{ marginTop: 24 }}
              >
                {otpLoading
                  ? <><span className="spinner" /> Verifying…</>
                  : 'Verify & Continue'}
              </button>

              <button
                className="btn btn-outline login-page__demo-btn"
                onClick={() => { setShowOtp(false); setOtpDigits(['','','','','','']); }}
                style={{ marginTop: 12 }}
              >
                ← Back to Sign Up
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ── MAIN LOGIN / SIGNUP SCREEN ─────────────────────────────
  return (
    <div className="login-page">
      <div className="login-page__grid">
        <aside className="login-page__hero" aria-hidden="true">
          <div className="login-page__hero-content">
            <div className="login-page__logo">🎓</div>
            <h1 className="login-page__hero-title">CampusEvents</h1>
            <p className="login-page__hero-sub">Academic Portal</p>
            <div className="login-page__hero-divider" />
            <p className="login-page__hero-desc">
              Attend & Explore. Join the conversation. Sign in to discover
              upcoming lectures, seminars, and cultural events on campus.
            </p>
            <div className="login-page__hero-features">
              <div className="login-page__hero-feature">
                <span className="material-symbols-outlined login-page__feature-icon">event</span>
                <div>
                  <strong>Event Dashboard</strong>
                  <p>Manage active event listings</p>
                </div>
              </div>
              <div className="login-page__hero-feature">
                <span className="material-symbols-outlined login-page__feature-icon">group</span>
                <div>
                  <strong>Attendance Records</strong>
                  <p>Review student registration data</p>
                </div>
              </div>
            </div>
          </div>
          <div className="login-page__hero-bg" aria-hidden="true">
            <div className="login-page__hero-circle login-page__hero-circle--1" />
            <div className="login-page__hero-circle login-page__hero-circle--2" />
            <div className="login-page__hero-circle login-page__hero-circle--3" />
          </div>
        </aside>

        <main className="login-page__form-panel">
          <div className="login-page__form-wrapper animate-scale-in">
            {/* Tab switcher */}
            <div className="login-page__tabs" role="tablist" aria-label="Login type">
              <button
                role="tab"
                aria-selected={activeTab === 'student'}
                className={`login-page__tab ${activeTab === 'student' ? 'active' : ''}`}
                onClick={() => { setActiveTab('student'); setErrors({}); if (isSignUp) setSignUpForm((f) => ({ ...f, role: 'student' })); }}
              >
                <span className="material-symbols-outlined">school</span>
                Student
              </button>
              <button
                role="tab"
                aria-selected={activeTab === 'faculty'}
                className={`login-page__tab ${activeTab === 'faculty' ? 'active' : ''}`}
                onClick={() => { setActiveTab('faculty'); setErrors({}); if (isSignUp) setSignUpForm((f) => ({ ...f, role: 'faculty' })); }}
              >
                <span className="material-symbols-outlined">person_pin</span>
                Faculty
              </button>
            </div>

            <div className="login-page__form-header">
              <h2 className="login-page__form-title">
                {isSignUp
                  ? (activeTab === 'student' ? 'Student Sign Up' : 'Faculty Sign Up')
                  : (activeTab === 'student' ? 'Student Sign In' : 'Faculty Sign In')}
              </h2>
              <p className="login-page__form-subtitle">
                {isSignUp
                  ? 'Create your account to get started'
                  : (activeTab === 'student' ? 'Access your academic event portal' : 'Access the administrative dashboard')}
              </p>
            </div>

            {errors.general && (
              <div className="login-page__error-alert" role="alert">
                <span className="material-symbols-outlined">error</span>
                {errors.general}
              </div>
            )}

            {successMsg && (
              <div className="login-page__success-alert" role="status">
                <span className="material-symbols-outlined">check_circle</span>
                {successMsg}
              </div>
            )}

            {/* ── LOGIN FORM ── */}
            {!isSignUp && (
              <form onSubmit={handleLogin} noValidate>
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label htmlFor="login-email" className="form-label">Email Address</label>
                  <input
                    id="login-email" type="email"
                    className={`form-input ${errors.email ? 'error' : ''}`}
                    placeholder={activeTab === 'student' ? 'your.name@gmail.com' : 'faculty@gmail.com'}
                    value={form.email} onChange={handleChange('email')} autoComplete="email"
                  />
                  {errors.email && <span className="form-error" role="alert">{errors.email}</span>}
                </div>

                <div className="form-group" style={{ marginBottom: 8 }}>
                  <label htmlFor="login-password" className="form-label">Password</label>
                  <div className="login-page__password-wrapper">
                    <input
                      id="login-password" type={showPassword ? 'text' : 'password'}
                      className={`form-input ${errors.password ? 'error' : ''}`}
                      placeholder="••••••••"
                      value={form.password} onChange={handleChange('password')} autoComplete="current-password"
                    />
                    <button type="button" className="login-page__password-toggle"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                  {errors.password && <span className="form-error" role="alert">{errors.password}</span>}
                </div>

                <button type="submit" className="btn btn-primary btn-lg login-page__submit" disabled={loading} id="login-submit-btn">
                  {loading ? <><span className="spinner" /> Signing in…</> : 'Sign In'}
                </button>

                <button type="button" className="btn btn-outline login-page__demo-btn" onClick={switchMode} id="signup-toggle-btn">
                  <span className="material-symbols-outlined">person_add</span>
                  Create an Account
                </button>
              </form>
            )}

            {/* ── SIGN UP FORM ── */}
            {isSignUp && (
              <form onSubmit={handleSignUp} noValidate>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label htmlFor="signup-name" className="form-label">Full Name</label>
                  <input id="signup-name" type="text"
                    className={`form-input ${errors.fullName ? 'error' : ''}`}
                    placeholder="John Doe" value={signUpForm.fullName} onChange={handleChange('fullName')} autoComplete="name" />
                  {errors.fullName && <span className="form-error" role="alert">{errors.fullName}</span>}
                </div>

                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label htmlFor="signup-email" className="form-label">Email Address</label>
                  <input id="signup-email" type="email"
                    className={`form-input ${errors.email ? 'error' : ''}`}
                    placeholder="your.name@gmail.com" value={signUpForm.email} onChange={handleChange('email')} autoComplete="email" />
                  {errors.email && <span className="form-error" role="alert">{errors.email}</span>}
                </div>

                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label htmlFor="signup-password" className="form-label">Password</label>
                  <div className="login-page__password-wrapper">
                    <input id="signup-password" type={showPassword ? 'text' : 'password'}
                      className={`form-input ${errors.password ? 'error' : ''}`}
                      placeholder="Min. 6 characters" value={signUpForm.password} onChange={handleChange('password')} autoComplete="new-password" />
                    <button type="button" className="login-page__password-toggle"
                      onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                  {errors.password && <span className="form-error" role="alert">{errors.password}</span>}
                </div>

                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label htmlFor="signup-confirm" className="form-label">Confirm Password</label>
                  <input id="signup-confirm" type="password"
                    className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                    placeholder="Repeat your password" value={signUpForm.confirmPassword} onChange={handleChange('confirmPassword')} autoComplete="new-password" />
                  {errors.confirmPassword && <span className="form-error" role="alert">{errors.confirmPassword}</span>}
                </div>

                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label htmlFor="signup-dept" className="form-label">Department</label>
                  <select id="signup-dept"
                    className={`form-input ${errors.department ? 'error' : ''}`}
                    value={signUpForm.department} onChange={handleChange('department')}>
                    <option value="">Select department…</option>
                    {departmentOptions.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors.department && <span className="form-error" role="alert">{errors.department}</span>}
                </div>

                <button type="submit" className="btn btn-primary btn-lg login-page__submit" disabled={loading} id="signup-submit-btn">
                  {loading ? <><span className="spinner" /> Sending OTP…</> : 'Create Account & Verify'}
                </button>

                <button type="button" className="btn btn-outline login-page__demo-btn" onClick={switchMode} id="login-toggle-btn">
                  <span className="material-symbols-outlined">login</span>
                  Already have an account? Sign In
                </button>
              </form>
            )}

            <div className="login-page__help">
              <a href="#" className="login-page__help-link">Request Admin Access</a>
              <span className="login-page__help-sep">·</span>
              <a href="#" className="login-page__help-link">IT Support Helpdesk</a>
            </div>
          </div>

          <footer className="login-page__footer">
            <p>© 2024 University Department of Academic Excellence. All rights reserved.</p>
            <div className="login-page__footer-links">
              <a href="#">Support</a>
              <a href="#">Privacy Policy</a>
              <a href="#">Campus Directory</a>
              <a href="#">Terms of Service</a>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default LoginPage;
