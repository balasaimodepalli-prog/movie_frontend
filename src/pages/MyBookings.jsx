import { useState, useEffect, useContext } from 'react';
import { API_URL, getAuthHeaders } from '../api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return navigate('/login');

    const fetchBookings = async () => {
      const res = await fetch(`${API_URL}/bookings/my`, { headers: getAuthHeaders() });
      if (res.ok) setBookings(await res.json());
    };
    fetchBookings();
  }, [user, navigate]);

  const [message, setMessage] = useState('');

  const handleCancel = async (id) => {
    try {
      const res = await fetch(`${API_URL}/bookings/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setBookings(bookings.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
        setMessage('Booking successfully cancelled!');
      } else {
        setMessage('Failed to cancel booking.');
      }
    } catch (err) {
      setMessage('Network error while cancelling.');
    }
    
    // Clear message after 3 seconds
    setTimeout(() => setMessage(''), 3000);
  };


  return (
    <div className="container">
      <button onClick={() => navigate(-1)} className="btn">Back</button>
      
      <h2>My Bookings</h2>
      {message && <p style={{ backgroundColor: '#d4edda', color: '#155724', padding: '10px', borderRadius: '4px' }}>{message}</p>}
      
      {bookings.length === 0 ? (
        <p>You have no bookings yet.</p>
      ) : (
        <div className="list">
          {bookings.map((booking) => (
            <div key={booking._id} className="card">
              <div>
                <h3>{booking.show?.movie?.title}</h3>
                <p>Theater: {booking.show?.theater?.name} ({booking.show?.theater?.city})</p>
                <p>Date: {booking.show?.date} at {booking.show?.time}</p>
                <p>Seats: {booking.seats.join(', ')}</p>
                <p>Total Paid: ₹{booking.totalAmount}</p>
                <p>Status: <strong style={{ color: booking.status === 'cancelled' ? 'red' : 'green' }}>{booking.status}</strong></p>
              </div>
              
              <div>
                {booking.status === 'confirmed' && (
                  <button onClick={() => handleCancel(booking._id)} className="btn" style={{ backgroundColor: '#dc3545' }}>
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
