import React from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/auth.css';

const schema = Yup.object({
  name: Yup.string().min(20, 'Min 20 characters').max(60, 'Max 60 characters').required('Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  address: Yup.string().max(400, 'Max 400 characters').required('Address is required'),
  password: Yup.string()
    .min(8, 'Min 8')
    .max(16, 'Max 16')
    .matches(/[A-Z]/, 'At least one uppercase')
    .matches(/[!@#$%^&*(),.?":{}|<>]/, 'At least one special')
    .required('Password is required'),
});

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const form = useFormik({
    initialValues: { name: '', email: '', address: '', password: '' },
    validationSchema: schema,
    onSubmit: async (values, { setSubmitting, setStatus }) => {
      try {
        await register(values);
        navigate('/login');
      } catch {
        setStatus('Could not register. Email may already exist.');
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-head">
          <h1 className="auth-title">Create account</h1>
          <p className="auth-sub">Join the Ratings Platform</p>
        </div>

        <form className="form" onSubmit={form.handleSubmit}>
          <div className="form-row">
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" name="name" className="input" placeholder="At least 20 characters"
                   value={form.values.name} onChange={form.handleChange}/>
            {form.touched.name && form.errors.name && <div className="error">{form.errors.name}</div>}
          </div>

          <div className="form-row">
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" className="input" placeholder="you@example.com"
                   value={form.values.email} onChange={form.handleChange}/>
            {form.touched.email && form.errors.email && <div className="error">{form.errors.email}</div>}
          </div>

          <div className="form-row">
            <label className="label" htmlFor="address">Address</label>
            <input id="address" name="address" className="input" placeholder="Your address"
                   value={form.values.address} onChange={form.handleChange}/>
            {form.touched.address && form.errors.address && <div className="error">{form.errors.address}</div>}
          </div>

          <div className="form-row">
            <label className="label" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="input" placeholder="8–16 chars, 1 uppercase, 1 special"
                   value={form.values.password} onChange={form.handleChange}/>
            {form.touched.password && form.errors.password && <div className="error">{form.errors.password}</div>}
          </div>

          {form.status && <div className="error">{form.status}</div>}

          <div className="actions">
            <button className="btn" type="submit" disabled={form.isSubmitting}>
              {form.isSubmitting ? 'Creating…' : 'Sign up'}
            </button>
            <div className="muted">
              Already have an account? <Link to="/login">Log in</Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
