import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { API_URL } from '../api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }

      if (res.ok) {
        // Log them in immediately after register
        await login(email, password);
        navigate('/');
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (e) {
      setError('Network error',e);
    }
  };

  return (
    <div className="container1">
      <form onSubmit={handleSubmit} className="form">
        <h2>Register</h2>
        {error && <p className="error">{error}</p>}

        <div className="group">
          <label>Name:</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="input" />
        </div>

        <div className="group">
          <label>Email:</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="input" />
        </div>

        <div className="group">
          <label>Password:</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength="6" required className="input" />
        </div>

        <button type="submit" className="btn">Register</button>
        <p>Already have an account? <Link to="/login">Login here</Link></p>
      </form>
    </div>
  );
}
