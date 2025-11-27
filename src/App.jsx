import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Courses from './components/Courses';
import CourseDetail from './components/CourseDetail';
import Quiz from './components/Quiz';
import AdminDashboard from './components/AdminDashboard';
import { usersAPI } from './services/api';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      fetchUserData();
    }
  }, [token]); // Add token as dependency

  const fetchUserData = async () => {
    try {
      // Extract username from token
      const payload = JSON.parse(atob(token.split('.')[1]));
      const response = await usersAPI.getByUsername(payload.sub);
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
      logout();
    }
  };

  const login = (newToken) => {
    setToken(newToken);
    localStorage.setItem('token', newToken);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <Router>
      <div className="App">
        <Navbar user={user} onLogout={logout} />
        
        <main>
          <Routes>
            <Route path="/" element={
              <div className="hero">
                <div className="container">
                  <h1>Welcome to Learning Hub</h1>
                  <p>Your comprehensive platform for online learning</p>
                  <a href="/courses" className="btn btn-primary">Browse Courses</a>
                </div>
              </div>
            } />
            <Route path="/login" element={<Login onLogin={login} />} />
            <Route path="/register" element={<Register onRegister={login} />} />
            <Route path="/dashboard" element={<Dashboard user={user} />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetail user={user} />} />
            <Route path="/quiz/:id" element={<Quiz user={user} />} />
            <Route path="/admin" element={<AdminDashboard user={user} />} />
          </Routes> 
        </main>
      </div>
    </Router>
  );
}

export default App;