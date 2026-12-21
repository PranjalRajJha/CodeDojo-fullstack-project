import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { LogOut, Shield } from 'lucide-react';
import { logoutUser } from '../authSlice';
import Logo from './Logo';

const linkClass = ({ isActive }) =>
  `px-3 py-1.5 rounded-md text-sm font-medium ${
    isActive ? 'text-base-content bg-base-300/60' : 'text-base-content/60 hover:text-base-content'
  }`;

// wide = full-width bar (problem page); otherwise content is centred
function Navbar({ wide = false, children }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const initial = user?.firstName?.charAt(0)?.toUpperCase() || '?';

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-base-300 bg-base-100">
      <div className={`h-full flex items-center gap-6 px-4 ${wide ? '' : 'max-w-6xl mx-auto'}`}>
        <Logo />

        <nav className="flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>Problems</NavLink>
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={linkClass}>Admin</NavLink>
          )}
        </nav>

        <div className="flex-1 flex justify-center min-w-0">{children}</div>

        {user && (
          <div className="dropdown dropdown-end">
            <button
              tabIndex={0}
              className="h-8 w-8 rounded-full bg-primary/15 text-primary text-sm font-semibold grid place-items-center hover:bg-primary/25"
              aria-label="Account menu"
            >
              {initial}
            </button>
            <ul tabIndex={0} className="dropdown-content menu mt-2 w-56 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg z-40">
              <li className="px-3 py-2 pointer-events-none">
                <div className="flex flex-col items-start gap-0 p-0">
                  <span className="font-medium">{user.firstName}</span>
                  <span className="text-xs text-base-content/50 truncate max-w-full">{user.emailId}</span>
                </div>
              </li>
              <div className="my-1 h-px bg-base-300" />
              {user.role === 'admin' && (
                <li><NavLink to="/admin"><Shield size={16} /> Admin panel</NavLink></li>
              )}
              <li>
                <button onClick={() => dispatch(logoutUser())}><LogOut size={16} /> Log out</button>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
