import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import useAuth from '../hooks/useAuth';
import { getApiErrorMessage } from '../utils/api';
import { validateRegister } from '../utils/validators';

const initialState = { name: '', email: '', password: '', confirmPassword: '', role: 'STUDENT' };

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [serverMessage, setServerMessage] = useState('');
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setValues((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateRegister(values);
    setErrors(nextErrors);
    setServerError('');
    setServerMessage('');
    if (Object.keys(nextErrors).length) return;

    try {
      setLoading(true);
      await register(values);
      setServerMessage('Registration successful. Please login.');
      setTimeout(() => navigate('/login'), 900);
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-grid">
      <div className="card">
        <h2>Create account</h2>
        <p className="muted">All values are validated before the request goes to the backend.</p>
        <form onSubmit={handleSubmit} className="form-grid">
          <FormField label="Name" error={errors.name}>
            <input name="name" value={values.name} onChange={handleChange} placeholder="Full name" />
          </FormField>
          <FormField label="Email" error={errors.email}>
            <input name="email" value={values.email} onChange={handleChange} placeholder="you@example.com" />
          </FormField>
          <FormField label="Password" error={errors.password}>
            <input type="password" name="password" value={values.password} onChange={handleChange} placeholder="Strong password" />
          </FormField>
          <FormField label="Confirm password" error={errors.confirmPassword}>
            <input type="password" name="confirmPassword" value={values.confirmPassword} onChange={handleChange} placeholder="Repeat password" />
          </FormField>
          <FormField label="Role" error={errors.role}>
            <select name="role" value={values.role} onChange={handleChange}>
              <option value="STUDENT">Student</option>
              <option value="EDUCATOR">Educator</option>
              <option value="ADMIN">Admin</option>
            </select>
          </FormField>
          {serverMessage ? <div className="form-success">{serverMessage}</div> : null}
          {serverError ? <div className="form-error">{serverError}</div> : null}
          <button className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Register'}</button>
        </form>
        <p className="muted">Already registered? <Link to="/login">Login</Link></p>
      </div>
    </section>
  );
}
