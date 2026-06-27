import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../api';

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);

  // Simple Local Filters
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mRes, sRes] = await Promise.all([fetch(`${API_URL}/movies`), fetch(`${API_URL}/shows`)]);
        setMovies(await mRes.json());
        setShows(await sRes.json());
      } catch (err) {
        console.error("Failed to fetch", err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;

  const filteredMovies = movies.filter(m => {
    if (search && !m.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (genre && !m.genre_ids.includes(Number(genre))) return false;
    if (location) {
      const hasShowInLocation = shows.some(s => (s.movie?._id || s.movie) === m._id && s.theater?.city === location);
      if (!hasShowInLocation) return false;
    }
    return true;
  });

  return (
    <div className="container">
      <h2>Now Showing</h2>

      <div className="group" style={{ flexDirection: 'row', gap: '10px', flexWrap: 'wrap' }}>
        <input type="text" placeholder="Search Movie..." className="input" onChange={e => setSearch(e.target.value)} />
        <select className="input" onChange={e => setGenre(e.target.value)}>
          <option value="">All Genres</option>
          <option value="28">Action</option>
          <option value="35">Comedy</option>
          <option value="18">Drama</option>
          <option value="10749">Romance</option>
          <option value="53">Thriller</option>
          <option value="27">Horror</option>
          <option value="10751">Family</option>
          <option value="878">SciFi</option>
        </select>
        <select className="input" onChange={e => setLocation(e.target.value)}>
          <option value="">All Locations</option>
          <option value="Vijayawada">Vijayawada</option>
          <option value="Guntur">Guntur</option>
          <option value="Eluru">Eluru</option>
          <option value="Bhimavaram">Bhimavaram</option>
          <option value="Rajahmundry">Rajahmundry</option>
          <option value="Narsapur">Narsapur</option>
        </select>
      </div>

      <div className="grid">
        {filteredMovies.map(movie => (
          <div key={movie._id} className="card">
            <Link to={`/movie/${movie._id}`} state={{ selectedLocation: location }}>
              <img src={movie.posterUrl} alt={movie.title} />
              <h3>{movie.title}</h3>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
