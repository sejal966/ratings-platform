import React from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/auth.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const form = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email').required('Email is required'),
      password: Yup.string().required('Password is required'),
    }),
    onSubmit: async (values, { setSubmitting, setStatus }) => {
      try {
        await login(values.email, values.password);
        const token = localStorage.getItem('token')!;
        const payload = JSON.parse(atob(token.split('.')[1]));
        const role = payload.role;
        if (role === 'admin') navigate('/admin');
        else if (role === 'store_owner') navigate('/owner');
        else navigate('/stores');
      } catch {
        setStatus('Invalid email or password');
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="auth-viewport">
      <div className="auth-card">
        {/* Left side: hero */}
        <div className="auth-side">
          <div className="auth-badge">
            <span>⭐</span> Ratings Platform
          </div>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-sub">
            Rate your favorite stores and see what others think. Sign in to continue.
          </p>
        </div>

        {/* Right side: form */}
        <div className="form-col">
          <form className="form" onSubmit={form.handleSubmit}>
            <div className="form-row">
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email" name="email" className="input"
                placeholder="you@example.com"
                value={form.values.email}
                onChange={form.handleChange}
              />
              {form.touched.email && form.errors.email && <div className="error">{form.errors.email}</div>}
            </div>

            <div className="form-row">
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password" name="password" type="password" className="input"
                placeholder="••••••••"
                value={form.values.password}
                onChange={form.handleChange}
              />
              {form.touched.password && form.errors.password && <div className="error">{form.errors.password}</div>}
            </div>

            {form.status && <div className="error">{form.status}</div>}

            <div className="actions">
              <button className="btn" type="submit" disabled={form.isSubmitting}>
                {form.isSubmitting ? 'Signing in…' : 'Sign in'}
              </button>
              <div className="muted">
                New here? <Link to="/register">Create an account</Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
