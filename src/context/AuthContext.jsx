import { createContext, useState, useEffect } from 'react';
import { API_URL, getAuthHeaders } from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Holds the logged-in user data
  const [loading, setLoading] = useState(true); // Tells us if we are still checking the token

  useEffect(() => {
    // When the app starts, check if there's a token saved in localStorage
    const fetchUser = async () => {
      const token = localStorage.getItem('token');

      if (token) {
        try {
          // Ask the backend who this token belongs to
          const res = await fetch(`${API_URL}/auth/me`, {
            headers: getAuthHeaders(),
          });

          if (res.ok) {
            const data = await res.json();
            setUser(data); // Save the user data in state
          } else {
            localStorage.removeItem('token'); // Token is invalid, remove it
          }
        } catch (error) {
          console.log("Failed to fetch user", error);
        }
      }
      setLoading(false); // Done checking
    };

    fetchUser();
  }, []);

  const login = async (email, password) => {
    try {
      // Send email and password to backend
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }

      if (res.ok) {
        localStorage.setItem('token', data.token); // Save the new token
        setUser(data.user || data); // Set the user
        return { success: true };
      }

      return { success: false, message: data.message || 'Login failed' };
    } catch (error) {
      return { success: false, message: 'Network error' };
    }
  };

  const logout = () => {
    // Remove token and clear user state
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
