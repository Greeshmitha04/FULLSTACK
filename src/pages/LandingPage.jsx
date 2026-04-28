import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <section className="hero">
      <div className="hero-card plain-opening">
        <h1>OCMS Learning Portal</h1>
        <div className="row center gap-md wrap" style={{ marginTop: '1.5rem' }}>
          <Link to="/login" className="btn btn-primary">Login</Link>
          <Link to="/register" className="btn btn-outline">Register</Link>
        </div>
      </div>
    </section>
  );
}
