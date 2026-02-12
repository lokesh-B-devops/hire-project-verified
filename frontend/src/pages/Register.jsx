import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserCircle, Mail, Lock, ArrowRight, Shield, Briefcase, ShieldCheck } from 'lucide-react';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext'; // Assuming AuthContext is in ../context/AuthContext

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState('student');
    const [gstin, setGstin] = useState('');
    const [gstData, setGstData] = useState(null);
    const [companyEmail, setCompanyEmail] = useState('');
    const [otpCode, setOtpCode] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [emailVerified, setEmailVerified] = useState(false);
    const [linkedinProfile, setLinkedinProfile] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/auth/register', {
                email,
                password,
                full_name: fullName,
                role,
                gstin: role === 'employer' ? gstin : null,
                linkedin_profile: role === 'employer' ? linkedinProfile : null,
                company_email: role === 'employer' ? companyEmail : null
            });
            // Auto-login after register
            const loginRes = await api.post('/auth/login', { email, password });
            const { access_token, user_email, user_name } = loginRes.data;
            login({ email: user_email, full_name: user_name, role }, access_token);
            navigate(role === 'employer' ? '/employer' : '/student');
        } catch (err) {
            setError(err.response?.data?.detail || 'Registration failed');
        }
    };

    return (
        <div className="fixed inset-0 flex flex-col md:flex-row bg-[#f8f9fa] overflow-hidden">
            {/* Left Side: Brand Area */}
            <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: "circOut" }}
                className="hidden md:flex md:w-1/2 bg-slate-900 relative items-center justify-center p-20 overflow-hidden"
            >
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-primary rounded-full blur-[120px] -mr-48 -mt-48"></div>
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400 rounded-full blur-[120px] -ml-48 -mb-48"></div>
                </div>

                <div className="relative z-10 text-white">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.3, duration: 1 }}
                        className="mb-8"
                    >
                        <Shield size={80} className="text-primary mb-6 animate-float" />
                        <h1 className="text-6xl font-black tracking-tighter mb-4">
                            Join <span className="text-primary">Verified</span>
                        </h1>
                        <p className="text-xl text-slate-400 font-medium max-w-md leading-relaxed">
                            Create your account to access the world's first AI-secured recruitment ecosystem.
                        </p>
                    </motion.div>
                </div>
            </motion.div>

            {/* Right Side: Register Form */}
            <motion.div
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: "circOut" }}
                className="w-full md:w-1/2 flex items-center justify-center p-8 md:p-16 bg-white overflow-y-auto"
            >
                <div className="w-full max-w-md">
                    <div className="mb-10">
                        <h2 className="text-4xl font-black text-slate-900 mb-2">Create Account</h2>
                        <p className="text-slate-500 font-medium">Begin your journey with AI-powered trust</p>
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
                                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-1">Full Name</label>
                                <div className="relative">
                                    <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                    <input
                                        type="text"
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-primary/30 focus:bg-white transition-all font-bold text-slate-700"
                                        placeholder="John Doe"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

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
                                        disabled={emailVerified}
                                    />
                                    {!emailVerified && (
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                setOtpSent(true);
                                                try {
                                                    await api.post('/auth/send-otp', { email });
                                                    setError('');
                                                } catch (err) {
                                                    setError(err.response?.data?.detail || 'Failed to send OTP');
                                                }
                                            }}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900 text-white text-[10px] font-black px-4 py-2 rounded-xl hover:bg-primary transition-all disabled:opacity-50"
                                            disabled={!email.includes('@')}
                                        >
                                            {otpSent ? 'Resend' : 'Send OTP'}
                                        </button>
                                    )}
                                </div>
                            </div>

                            <AnimatePresence>
                                {otpSent && !emailVerified && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="group"
                                    >
                                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-1 text-center">Enter 6-Digit OTP</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                maxLength="6"
                                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-6 outline-none focus:border-primary/30 focus:bg-white transition-all font-bold text-slate-700 tracking-[1em] text-center"
                                                placeholder="000000"
                                                value={otpCode}
                                                onChange={(e) => setOtpCode(e.target.value)}
                                            />
                                            <button
                                                type="button"
                                                onClick={async () => {
                                                    try {
                                                        await api.post('/auth/verify-otp', { email, otp_code: otpCode });
                                                        setEmailVerified(true);
                                                        setOtpSent(false);
                                                        setOtpCode('');
                                                        setError('');
                                                    } catch (err) {
                                                        setError(err.response?.data?.detail || 'Invalid OTP');
                                                    }
                                                }}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white text-[10px] font-black px-4 py-2 rounded-xl hover:bg-blue-600 transition-all"
                                            >
                                                Verify
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <AnimatePresence>
                                {emailVerified && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <ShieldCheck className="text-blue-600" size={18} />
                                            <div className="text-blue-900 font-black text-xs uppercase tracking-wider">Email Verified</div>
                                        </div>
                                        <button type="button" onClick={() => setEmailVerified(false)} className="text-[10px] font-black uppercase text-blue-400 hover:text-blue-600 transition-colors">Change</button>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="group">
                                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-1">Security Key (Password)</label>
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

                            {role === 'employer' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="space-y-4 pt-2 border-t border-slate-100"
                                >
                                    <div className="group">
                                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-1">Company GSTIN <span className="text-red-400">*</span></label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-6 outline-none focus:border-primary/30 focus:bg-white transition-all font-bold text-slate-700 uppercase"
                                                placeholder="22AAAAA0000A1Z5"
                                                value={gstin}
                                                onChange={(e) => setGstin(e.target.value)}
                                                required={role === 'employer'}
                                            />
                                            {gstin.length === 15 && (
                                                <button
                                                    type="button"
                                                    onClick={async () => {
                                                        try {
                                                            const res = await api.get(`/auth/gst-verify/${gstin}`);
                                                            setGstData(res.data);
                                                        } catch (err) {
                                                            console.error(err);
                                                            setGstData(null);
                                                        }
                                                    }}
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900 text-white text-[10px] font-black px-4 py-2 rounded-xl hover:bg-primary transition-all"
                                                >
                                                    Verify
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <AnimatePresence>
                                        {gstData && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="bg-green-50 border border-green-100 p-4 rounded-2xl space-y-2"
                                            >
                                                <div className="flex items-center gap-2 text-green-600 font-black text-xs uppercase tracking-wider">
                                                    <ShieldCheck size={14} /> Data Fetched Automatically
                                                </div>
                                                <div className="text-slate-700 font-bold text-sm">{gstData.legal_name}</div>
                                                <div className="text-slate-400 text-[10px] leading-tight font-medium uppercase">{gstData.address}</div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <div className="group">
                                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-1">Verified Gmail / Company ID <span className="text-red-400">*</span></label>
                                        <div className="relative">
                                            <input
                                                type="email"
                                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-6 outline-none focus:border-primary/30 focus:bg-white transition-all font-bold text-slate-700"
                                                placeholder="yourname@gmail.com"
                                                value={companyEmail}
                                                onChange={(e) => setCompanyEmail(e.target.value)}
                                                disabled={emailVerified}
                                            />
                                            {!emailVerified && (
                                                <button
                                                    type="button"
                                                    onClick={async () => {
                                                        console.log("SENDING OTP TO:", companyEmail);
                                                        try {
                                                            const res = await api.post('/auth/send-otp', { email: companyEmail });
                                                            console.log("OTP SEND RESPONSE:", res.data);
                                                            setOtpSent(true);
                                                            setError('');
                                                        } catch (err) {
                                                            console.error("OTP SEND ERROR:", err);
                                                            setError(err.response?.data?.detail || 'Failed to send OTP');
                                                        }
                                                    }}
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900 text-white text-[10px] font-black px-4 py-2 rounded-xl hover:bg-primary transition-all disabled:opacity-50"
                                                    disabled={!companyEmail.includes('@')}
                                                >
                                                    {otpSent ? 'Resend' : 'Send OTP'}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <AnimatePresence>
                                        {otpSent && !emailVerified && (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="group"
                                            >
                                                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-1">Enter 6-Digit OTP</label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        maxLength="6"
                                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-6 outline-none focus:border-primary/30 focus:bg-white transition-all font-bold text-slate-700 tracking-[1em] text-center"
                                                        placeholder="000000"
                                                        value={otpCode}
                                                        onChange={(e) => setOtpCode(e.target.value)}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={async () => {
                                                            console.log("VERIFYING OTP:", otpCode, "FOR:", companyEmail);
                                                            try {
                                                                const res = await api.post('/auth/verify-otp', { email: companyEmail, otp_code: otpCode });
                                                                console.log("OTP VERIFY RESPONSE:", res.data);
                                                                setEmailVerified(true);
                                                                setOtpSent(false);
                                                                setError('');
                                                            } catch (err) {
                                                                console.error("OTP VERIFY ERROR:", err);
                                                                setError(err.response?.data?.detail || 'Invalid OTP');
                                                            }
                                                        }}
                                                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white text-[10px] font-black px-4 py-2 rounded-xl hover:bg-blue-600 transition-all"
                                                    >
                                                        Verify
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <AnimatePresence>
                                        {emailVerified && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                                                        <ShieldCheck size={16} />
                                                    </div>
                                                    <div>
                                                        <div className="text-blue-900 font-black text-xs uppercase tracking-wider">Identity Verified</div>
                                                        <div className="text-blue-600 text-[10px] font-bold">{companyEmail}</div>
                                                    </div>
                                                </div>
                                                <button onClick={() => setEmailVerified(false)} className="text-[10px] font-black uppercase text-blue-400 hover:text-blue-600 transition-colors">Change</button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <div className="group">
                                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 px-1">LinkedIn Profile <span className="text-red-400">*</span></label>
                                        <input
                                            type="url"
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-6 outline-none focus:border-primary/30 focus:bg-white transition-all font-bold text-slate-700"
                                            placeholder="https://linkedin.com/company/..."
                                            value={linkedinProfile}
                                            onChange={(e) => setLinkedinProfile(e.target.value)}
                                            required={role === 'employer'}
                                        />
                                    </div>
                                    <p className="text-[10px] items-center gap-2 flex text-slate-400 font-bold bg-blue-50 p-3 rounded-xl border border-blue-100 text-blue-600">
                                        ℹ️ Full verification (GST + LinkedIn + Email) grants maximum trust score.
                                    </p>
                                </motion.div>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-primary text-white font-black uppercase tracking-[0.2em] py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-blue-600 transition-all shadow-xl active:scale-95 group disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={!emailVerified}
                        >
                            <span className="text-sm">{emailVerified ? 'Create Verified Account' : 'Verify Email to Continue'}</span>
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <p className="text-center mt-10 text-slate-400 font-bold text-sm">
                        Member already? <Link to="/login" className="text-primary hover:text-blue-700 transition-colors">Sign In Instead</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
