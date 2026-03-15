import React, { useState, useEffect } from 'react';
import { Award, LogOut, Sun, Moon } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isDashboard = location.pathname.includes('dashboard');
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    // Default to dark theme if not set or set to dark
    if (savedTheme === 'light') {
      setIsLight(true);
      document.documentElement.classList.remove('dark');
    } else {
      setIsLight(false);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isLight;
    setIsLight(newTheme);
    if (newTheme) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <nav className="relative z-10 bg-white/5 dark:bg-black/20 backdrop-blur-xl border-b border-white/10 dark:border-white/5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-5 flex flex-wrap justify-between items-center gap-4">
        <Link to="/" className="flex items-center gap-3 decoration-0">
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-2xl shadow-2xl shadow-blue-500/20">
            <Award className="text-white" size={36} />
          </div>
          <h1 className="text-4xl font-black bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">
            CertifyPro
          </h1>
        </Link>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className="p-3 rounded-xl bg-white/10 dark:bg-white/5 text-blue-600 dark:text-blue-400 hover:scale-110 transition-all cursor-pointer border border-white/10"
            title="Toggle Light/Dark Theme"
          >
            {isLight ? <Moon size={24} /> : <Sun size={24} />}
          </button>

          <div className="flex gap-3">
            {!isDashboard ? (
              <>
                <Link to="/login/student">
                  <button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/30 transition-all cursor-pointer">
                    Student Login
                  </button>
                </Link>
                <Link to="/login/admin">
                  <button className="bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white px-6 py-3 rounded-xl font-bold border border-slate-300 dark:border-white/5 hover:scale-105 hover:bg-slate-300 dark:hover:bg-slate-700 transition-all cursor-pointer">
                    Admin Login
                  </button>
                </Link>
              </>
            ) : (
              <button 
                onClick={handleLogout} 
                className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-pink-600 text-white px-5 py-3 rounded-xl font-bold hover:shadow-xl transition-all cursor-pointer"
              >
                <LogOut size={20} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
