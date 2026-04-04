import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastContext';
import { authAPI } from '../services/api';

export default function AuthPage() {
  const [tab, setTab] = useState('login');
  const [loginForm, setLoginForm] = useState({ collegeId: '', password: '' });
  const [regForm, setRegForm] = useState({ name: '', collegeId: '', email: '', department: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [regError, setRegError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);
    try {
      const res = await authAPI.login({
        collegeId: loginForm.collegeId,
        password: loginForm.password,
      });
      login(res.data.user, res.data.token);
      toast.success('Welcome back!', `Hello, ${res.data.user.name}`);
      navigate('/dashboard');
    } catch (err) {
      // Show detailed error message from backend
      const errorMessage = err.response?.data?.message || err.message || 'Login failed. Please try again.';
      setLoginError(errorMessage);
      
      // Log error for debugging
      console.error('Login error:', {
        status: err.response?.status,
        message: errorMessage,
        code: err.response?.data?.code
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError('');
    if (regForm.password.length < 6) {
      setRegError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await authAPI.register(regForm);
      login(res.data.user, res.data.token);
      toast.success('Account created!', `Welcome, ${res.data.user.name}`);
      navigate('/dashboard');
    } catch (err) {
      // Show detailed error message from backend
      const errorMessage = err.response?.data?.message || err.message || 'Registration failed. Please try again.';
      const errors = err.response?.data?.errors;
      
      if (errors && Array.isArray(errors)) {
        setRegError(errors.join('\n'));
      } else {
        setRegError(errorMessage);
      }
      
      // Log error for debugging
      console.error('Registration error:', {
        status: err.response?.status,
        message: errorMessage,
        field: err.response?.data?.field,
        errors
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Animated background blobs */}
      <div className="auth-bg">
        <div className="auth-blob b1" />
        <div className="auth-blob b2" />
        <div className="auth-blob b3" />
      </div>

      <div className="auth-container">
        {/* Brand */}
        <div className="auth-brand">
          <span className="brand-icon">◈</span>
          <h1>Campus<br /><span>Lost &amp; Found</span></h1>
          <p>Report, discover, reunite.</p>
        </div>

        {/* Card */}
        <div className="auth-card">
          <div className="tab-switcher">
            <button
              className={`tab-btn ${tab === 'login' ? 'active' : ''}`}
              onClick={() => { setTab('login'); setLoginError(''); setRegError(''); }}
            >
              Sign In
            </button>
            <button
              className={`tab-btn ${tab === 'register' ? 'active' : ''}`}
              onClick={() => { setTab('register'); setLoginError(''); setRegError(''); }}
            >
              Register
            </button>
          </div>

          {/* ── Login ── */}
          {tab === 'login' && (
            <form className="auth-form" onSubmit={handleLogin}>
              <div className="field-group">
                <label>College ID</label>
                <input
                  type="text"
                  placeholder="e.g. CS2021001"
                  value={loginForm.collegeId}
                  onChange={(e) => setLoginForm({ ...loginForm, collegeId: e.target.value })}
                  required
                  autoComplete="username"
                />
              </div>
              <div className="field-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Your password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  required
                  autoComplete="current-password"
                />
              </div>
              {loginError && <div className="form-error">{loginError}</div>}
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In →'}
              </button>
            </form>
          )}

          {/* ── Register ── */}
          {tab === 'register' && (
            <form className="auth-form" onSubmit={handleRegister}>
              <div className="fields-row">
                <div className="field-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="field-group">
                  <label>College ID</label>
                  <input
                    type="text"
                    placeholder="e.g. CS2021001"
                    value={regForm.collegeId}
                    onChange={(e) => setRegForm({ ...regForm, collegeId: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="field-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="you@college.edu"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="fields-row">
                <div className="field-group">
                  <label>Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Science"
                    value={regForm.department}
                    onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="Min 6 characters"
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    required
                    autoComplete="new-password"
                  />
                </div>
              </div>
              {regError && <div className="form-error">{regError}</div>}
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Creating account…' : 'Create Account →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
