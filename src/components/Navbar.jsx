import { Link } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  return (
    <header className="header">
      <div className="container">
        <nav className="nav">
          <div className="nav-brand">
            <Link to="/">Learning Hub</Link>
          </div>
          <ul className="nav-links">
            {user ? (
              <>
                <li>
                  <Link to={user.role === 'ADMIN' ? "/admin" : "/dashboard"}>
                    Dashboard
                  </Link>
                </li>
                <li><Link to="/courses">Courses</Link></li>
                <li><span>Hello, {user.username} ({user.role})</span></li>
                <li><button onClick={onLogout} className="btn btn-secondary">Logout</button></li>
              </>
            ) : (
              <>
                <li><Link to="/login">Login</Link></li>
                <li><Link to="/register">Register</Link></li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;