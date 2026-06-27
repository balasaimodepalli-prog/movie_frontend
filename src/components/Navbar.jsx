import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="nav">
      <h1 className='title'>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          🎬 ChalanChitra
        </Link>
      </h1>

      <div className="links">
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link to="/my-bookings">My Bookings</Link>
            <span>Hi, {user.name}</span>
            <button onClick={handleLogout} className="btn">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
