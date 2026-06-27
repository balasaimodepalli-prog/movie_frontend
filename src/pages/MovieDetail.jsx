import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { API_URL } from '../api';

export default function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const locationState = useLocation().state;
  const selectedLocation = locationState?.selectedLocation || '';

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const [mRes, sRes] = await Promise.all([fetch(`${API_URL}/movies/${id}`), fetch(`${API_URL}/shows?movieId=${id}`)]);
      setMovie(await mRes.json());

      const showsData = await sRes.json();
      const filtered = selectedLocation ? showsData.filter(s => s.theater?.city === selectedLocation) : showsData;
      setShows(filtered);

      if (filtered.length > 0) {
        setSelectedDate([...new Set(filtered.map(s => s.date))].sort()[0]);
      }
    };
    fetchData();
  }, [id, selectedLocation]);

  if (!movie) return null;

  // Extract unique dates for the filter icons
  const uniqueDates = [...new Set(shows.map(s => s.date))].sort();

  // Filter shows based on selected date
  const filteredShows = shows.filter(show => !selectedDate || show.date === selectedDate);

  return (
    <div className="container">
      <button onClick={() => navigate(-1)} className="btn">Back</button>

      <div className="details">
        <h2>{movie.title}</h2>
        <img className="poster" src={movie.posterUrl} alt={movie.title} />
        <p>Rating: {movie.vote_average}</p>
        <p>Language: {movie.language === 'te' ? 'Telugu' : movie.language}</p>
        <p>{movie.description}</p>
      </div>

      <hr />

      <div className="shows">
        <h3>Available Shows</h3>

        {/* Date Filter Icons */}
        {uniqueDates.length > 0 && (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {uniqueDates.map(date => (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className="btn"
              >
                📅 {date}
              </button>
            ))}
          </div>
        )}

        <div className="grid">
          {filteredShows.length === 0 ? (
            <p>No shows available for this date.</p>
          ) : (
            filteredShows.map((show) => (
              <div key={show._id} className="card">
                <p>Theater: {show.theater?.name} ({show.theater?.city})</p>
                <p>Date: {show.date}</p>
                <p>Time: {show.time}</p>
                <p>Price: ₹{show.price}</p>
                <Link to={`/show/${show._id}/seats`} className="btn">Book Seats</Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
