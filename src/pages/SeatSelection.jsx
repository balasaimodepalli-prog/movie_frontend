import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_URL, getAuthHeaders } from '../api';
import { AuthContext } from '../context/AuthContext';

export default function SeatSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    const fetchShowAndSeats = async () => {
      const showRes = await fetch(`${API_URL}/shows/${id}`);
      setShow(await showRes.json());

      const seatsRes = await fetch(`${API_URL}/shows/${id}/seats`);
      const seatsData = await seatsRes.json();
      setSeats(seatsData.seats || []);
    };
    fetchShowAndSeats();
  }, [id]);

  const toggleSeat = (seat) => {
    setSelectedSeats(prev => prev.includes(seat) ? prev.filter(s => s !== seat) : [...prev, seat]);
  };

  const handleBook = async () => {
    if (!user) return navigate('/login');
    if (selectedSeats.length === 0) return alert('Select a seat');

    const res = await fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ showId: id, seats: selectedSeats })
    });

    if (res.ok) navigate('/my-bookings');
    else alert('Booking failed');
  };

  if (!show) return null;

  return (
    <div className="container">
      <h2>Book: {show.movie?.title}</h2>
      <p>{show.theater?.name} | {show.date} | {show.time}</p>

      <div className="seats" style={{ marginTop: '20px' }}>
        {seats.map((s) => (
          <button
            key={s.seat}
            className={`seat ${s.isBooked ? 'booked' : ''} ${selectedSeats.includes(s.seat) ? 'selected' : ''}`}
            disabled={s.isBooked}
            onClick={() => toggleSeat(s.seat)}
          >
            {s.seat}
          </button>
        ))}
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <p>Total: ₹{selectedSeats.length * show.price}</p>
        <button onClick={handleBook} className="btn">Book Now</button>
      </div>
    </div>
  );
}
