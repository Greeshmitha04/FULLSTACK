import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import useAuth from '../hooks/useAuth';
import { getApiErrorMessage } from '../utils/api';
import { validateLogin } from '../utils/validators';

const initialState = { email: '', password: '', role: 'STUDENT' };

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setValues((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    setServerError('');
    if (Object.keys(nextErrors).length) return;

    try {
      setLoading(true);
      const user = await login(values);
      const redirect = location.state?.from || (user.role === 'EDUCATOR' ? '/educator/courses' : user.role === 'STUDENT' ? '/student/learning' : '/dashboard');
      navigate(redirect);
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-grid">
      <div className="card">
        <h2>Login</h2>
        <p className="muted">Use your role, email and password to access your dashboard.</p>
        <form onSubmit={handleSubmit} className="form-grid">
          <FormField label="Email" error={errors.email}>
            <input name="email" value={values.email} onChange={handleChange} placeholder="you@example.com" />
          </FormField>
          <FormField label="Password" error={errors.password}>
            <input type="password" name="password" value={values.password} onChange={handleChange} placeholder="Enter password" />
          </FormField>
          <FormField label="Role" error={errors.role}>
            <select name="role" value={values.role} onChange={handleChange}>
              <option value="STUDENT">Student</option>
              <option value="EDUCATOR">Educator</option>
              <option value="ADMIN">Admin</option>
            </select>
          </FormField>
          {serverError ? <div className="form-error">{serverError}</div> : null}
          <button className="btn btn-primary" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
        </form>
        <p className="muted">New here? <Link to="/register">Create an account</Link></p>
      </div>
    </section>
  );
}
