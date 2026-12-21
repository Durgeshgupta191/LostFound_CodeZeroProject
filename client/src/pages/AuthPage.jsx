import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AuthPage() {
  const isRegister = useLocation().pathname === '/register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (isRegister && form.name.trim().length < 2) nextErrors.name = 'Enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (form.password.length < (isRegister ? 8 : 1)) nextErrors.password = isRegister ? 'Use at least 8 characters.' : 'Enter your password.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    try {
      const { data } = await api.post(`/auth/${isRegister ? 'register' : 'login'}`, form);
      setSession(data.user, data.token);
      toast(isRegister ? 'Welcome to LostLink.' : 'You’re signed in.');
      navigate('/dashboard');
    } catch (error) {
      const response = error.response;
      if (response?.status === 400 && response.data.errors) {
        setErrors(Object.fromEntries(response.data.errors.map(({ field, message }) => [field, message])));
      } else {
        toast(response?.data?.message || 'We could not sign you in. Please try again.', 'error');
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="auth-page">
      <Link to="/" className="brand auth-brand"><span className="brand-mark">L</span> lostlink</Link>
      <section className="auth-card">
        <Link className="auth-back" to="/"><ArrowLeft size={15} /> Back to LostLink</Link>
        <span className="auth-mark"><ShieldCheck size={21} /></span>
        <p className="date-label">{isRegister ? 'JOIN YOUR COMMUNITY' : 'WELCOME BACK'}</p>
        <h1>{isRegister ? 'A little closer to finding it.' : 'Good to have you back.'}</h1>
        <p className="auth-sub">{isRegister ? 'Create your account and let your campus help.' : 'Sign in to see what’s happening on campus.'}</p>
        <form onSubmit={submit} noValidate>
          {isRegister && <label>Your name<input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Alex Morgan" aria-invalid={Boolean(errors.name)} />{errors.name && <small className="field-error">{errors.name}</small>}</label>}
          <label>Email address<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@campus.edu" aria-invalid={Boolean(errors.email)} />{errors.email && <small className="field-error">{errors.email}</small>}</label>
          <label>Password<input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={isRegister ? 'At least 8 characters' : 'Your password'} aria-invalid={Boolean(errors.password)} />{errors.password && <small className="field-error">{errors.password}</small>}</label>
          <button disabled={pending} className="button-primary auth-submit">{pending ? 'Please wait…' : isRegister ? 'Create your account' : 'Sign in'}<ArrowRight size={16} /></button>
        </form>
        <p className="auth-switch">{isRegister ? 'Already part of the community?' : 'New to LostLink?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
      </section>
      <p className="auth-foot">A trusted space for your campus community</p>
    </main>
  );
}
