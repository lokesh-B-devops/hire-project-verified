import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, UserCircle, Briefcase, ShieldCheck, ArrowRight } from 'lucide-react';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';

const GOOGLE_CLIENT_ID = "574509833617-t5m8eq7ta77sok9lcpc0qb0rvcha9ep2.apps.googleusercontent.com";

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('student');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await api.post('/auth/login', { email, password });
            const { access_token, user_email, user_name, user_role } = response.data;
            const userData = { email: user_email, full_name: user_name, role: user_role };
            login(userData, access_token);
            navigate(userData.role === 'employer' ? '/employer' : '/student');
        } catch (err) {
            setError('Invalid credentials. Check your email or password.');
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const response = await api.post('/auth/google', {
                token: credentialResponse.credential,
                role: role
            });
            const { access_token, user_email, user_name, user_role } = response.data;
            login({ email: user_email, full_name: user_name, role: user_role }, access_token);
            navigate(user_role === 'employer' ? '/employer' : '/student');
        } catch (err) {
            console.error('Google Login Error:', err);
            setError('Google authentication failed.');
        }
    };

    return (
        <div className="fixed inset-0 flex flex-col md:flex-row bg-[#f8f9fa] overflow-hidden">
            {/* Left Side: Animated Brand Area */}
            <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: "circOut" }}
                className="hidden md:flex md:w-1/2 bg-slate-900 relative items-center justify-center p-20 overflow-hidden"
            >
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-0 left-0 w-96 h-96 bg-primary rounded-full blur-[120px] -ml-48 -mt-48"></div>
                    <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400 rounded-full blur-[120px] -mr-48 -mb-48"></div>
                </div>

                <div className="relative z-10 text-white">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.3, duration: 1 }}
                        className="mb-8"
                    >
                        <ShieldCheck size={80} className="text-primary mb-6" />
                        <h1 className="text-6xl font-black tracking-tighter mb-4">
                            Verified<span className="text-primary">Hire</span>
                        </h1>
                        <p className="text-xl text-slate-400 font-medium max-w-md leading-relaxed">
                            Securing the future of recruitment with AI-powered trust verification and real-time scam protection.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { icon: <ShieldCheck />, label: "Fraud Detection" },
                            { icon: <LogIn />, label: "Secure Access" },
                            { icon: <Briefcase />, label: "Verified Jobs" },
                            { icon: <UserCircle />, label: "AI Transcripts" }
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.5 + (i * 0.1) }}
                                className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center gap-3"
                            >
                                <div className="text-primary">{item.icon}</div>
                                <span className="text-xs font-bold uppercase tracking-wider">{item.label}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Right Side: Login Form */}
            <motion.div
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: "circOut" }}
                className="w-full md:w-1/2 flex items-center justify-center p-8 md:p-16 bg-white overflow-y-auto"
            >
                <div className="w-full max-w-md">
                    <div className="mb-10">
                        <h2 className="text-4xl font-black text-slate-900 mb-2">Welcome Back</h2>
                        <p className="text-slate-500 font-medium">Sign in to your secure workplace</p>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-bold mb-8 border border-red-100"
                        >
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="flex bg-slate-100 p-1.5 rounded-[1.5rem] gap-1 mb-8">
                            <button
                                type="button"
                                onClick={() => setRole('student')}
                                className={`flex-1 py-3 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${role === 'student' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                <UserCircle size={14} /> Student
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('employer')}
                                className={`flex-1 py-3 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${role === 'employer' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                <Briefcase size={14} /> Employer
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="group">
                                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                    <input
                                        type="email"
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-primary/30 focus:bg-white transition-all font-bold text-slate-700"
                                        placeholder="name@company.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="group">
                                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-1">Security Key</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                    <input
                                        type="password"
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-primary/30 focus:bg-white transition-all font-bold text-slate-700"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-slate-900 text-white font-black uppercase tracking-[0.2em] py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl active:scale-95 group"
                        >
                            <span className="text-sm">Authorize Access</span>
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </button>

                        <div className="relative my-10">
                            <div className="absolute inset-0 flex items-center"><div className="w-full border-t-2 border-slate-100"></div></div>
                            <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">
                                <span className="bg-white px-4">Cloud Identity</span>
                            </div>
                        </div>

                        <div className="relative w-full overflow-hidden rounded-2xl border-2 border-slate-100 hover:border-slate-200 transition-colors">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => setError('Verification failed.')}
                                useOneTap
                                shape="square"
                                theme="filled_blue"
                                width="100%"
                                text="continue_with"
                            />
                        </div>
                    </form>

                    <p className="text-center mt-10 text-slate-400 font-bold text-sm">
                        New member? <Link to="/register" className="text-primary hover:text-blue-700 transition-colors">Apply for Account</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
