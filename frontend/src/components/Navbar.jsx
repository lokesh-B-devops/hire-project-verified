import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const isHome = location.pathname === '/';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-3rem)] max-w-7xl">
            <div className={`glass px-10 py-5 rounded-[2.5rem] flex items-center justify-between transition-all duration-500 hover:shadow-2xl ${isHome ? 'border-white/10' : ''}`}>
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-lg group-hover:bg-primary transition-all duration-300">
                        <ShieldCheck size={24} />
                    </div>
                    <div>
                        <span className={`text-xl font-black tracking-tighter transition-colors ${isHome ? 'text-white' : 'text-slate-900'}`}>Verified<span className="text-primary">Hire</span></span>
                        <div className="h-0.5 w-0 group-hover:w-full bg-primary transition-all duration-500"></div>
                    </div>
                </Link>

                <div className="flex items-center gap-8">
                    {user ? (
                        <>
                            <div className="hidden md:flex items-center gap-6">
                                <Link to={user.role === 'employer' ? '/employer' : '/student'} className={`text-sm font-black uppercase tracking-widest transition-colors ${isHome ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-primary'}`}>Dashboard</Link>
                            </div>
                            <div className={`flex items-center gap-4 p-1.5 rounded-2xl border ${isHome ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'}`}>
                                <span className={`text-[10px] font-black uppercase tracking-widest px-3 ${isHome ? 'text-slate-400' : 'text-slate-400'}`}>
                                    {user.full_name}
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl hover:bg-primary transition-all active:scale-95 shadow-lg"
                                >
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex gap-6 items-center">
                            <Link to="/login" className={`text-sm font-black uppercase tracking-widest transition-colors ${isHome ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-primary'}`}>Login</Link>
                            <Link to="/register" className={`text-[10px] font-black uppercase tracking-widest px-8 py-4 rounded-2xl transition-all active:scale-95 shadow-xl ${isHome ? 'bg-primary text-white hover:bg-white hover:text-slate-900' : 'bg-slate-900 text-white hover:bg-primary'}`}>
                                Join Platform
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
