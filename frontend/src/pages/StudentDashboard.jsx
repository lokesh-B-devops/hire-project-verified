import React, { useState, useEffect } from 'react';
import { Search, ShieldCheck, MapPin, DollarSign, ArrowRight, MessageSquare, HelpCircle, TrendingUp } from 'lucide-react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [jobs, setJobs] = useState([]);

    const [resumeText, setResumeText] = useState('');
    const [optimizing, setOptimizing] = useState(false);
    const [optimizedData, setOptimizedData] = useState(null);
    const [scanUrl, setScanUrl] = useState('');
    const [scanning, setScanning] = useState(false);
    const [scanResult, setScanResult] = useState(null);
    const [suggestedQuestions, setSuggestedQuestions] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchJobs();
        fetchSuggestedQuestions();
    }, []);

    const fetchSuggestedQuestions = async () => {
        try {
            const res = await api.get('/interview/suggested-questions');
            setSuggestedQuestions(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchJobs = async () => {
        try {
            const res = await api.get('/job/list/verified');
            setJobs(res.data);
        } catch (err) {
            console.error(err);
            // Fallback mock
            setJobs([
                { id: 1, title: 'Software Engineer', employer_name: 'TechCorp', employer_email: 'employer@example.com', salary_range: '$100k-$130k', description: 'Join our safe AI team...' },
                { id: 2, title: 'Product Manager', employer_name: 'SafeHire', employer_email: 'employer@example.com', salary_range: '$90k-$120k', description: 'Leading trust and safety...' }
            ]);
        }
    };

    const handleApply = async (job) => {
        try {
            const res = await api.post(`/interview/create-room?student_email=${user.email}&employer_email=${job.employer_email}`);
            navigate(`/interview/${res.data.room_id}`);
        } catch (err) {
            console.error(err);
            alert('Failed to create secure interview room.');
        }
    };

    const handleOptimize = async () => {
        setOptimizing(true);
        try {
            const res = await api.post('/resume/optimize', { resume_text: resumeText });
            setOptimizedData(res.data);
        } catch (err) {
            console.error(err);
            alert('Optimization failed. Please try again.');
        } finally {
            setOptimizing(false);
        }
    };

    const handleScanUrl = async () => {
        let urlToScan = scanUrl.trim();
        if (!urlToScan) return;

        // Auto-prefix if missing
        if (!urlToScan.startsWith('http')) {
            urlToScan = 'https://' + urlToScan;
            setScanUrl(urlToScan);
        }

        console.log('Scanning URL:', urlToScan);
        setScanning(true);
        setScanResult(null);

        try {
            const res = await api.post('/scanner/scan-url', { url: urlToScan });
            console.log('API Success:', res.data);
            setScanResult(res.data);
        } catch (err) {
            console.error('API Error:', err);
            alert('Scan failed. Ensure the link is correct.');
        } finally {
            setScanning(false);
        }
    };

    return (
        <div className="space-y-12 max-w-7xl mx-auto pt-32 px-6 pb-20">
            {/* AI Resume Header Section */}
            <section className="bg-slate-900 p-12 rounded-[3.5rem] shadow-2xl relative overflow-hidden text-white">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full -mr-32 -mt-32 blur-[100px]"></div>
                <div className="relative z-10">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                        <div className="flex-1">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="bg-primary text-white p-5 rounded-[2rem] shadow-2xl shadow-primary/20 animate-float">
                                    <ShieldCheck size={40} />
                                </div>
                                <h1 className="text-5xl font-black tracking-tighter">Neural Profile Enhancement</h1>
                            </div>
                            <p className="text-slate-400 text-xl font-medium mb-10 max-w-xl leading-relaxed">
                                Our AI analyzes global industry trends to transform your raw experience into high-impact professional language.
                            </p>
                            <div className="relative group">
                                <textarea
                                    className="w-full bg-white/5 border-2 border-white/10 rounded-[2.5rem] p-8 min-h-[250px] outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-bold text-white placeholder:text-slate-600 shadow-inner"
                                    placeholder="Paste your resume or experience here..."
                                    value={resumeText}
                                    onChange={(e) => setResumeText(e.target.value)}
                                ></textarea>
                                <button
                                    onClick={handleOptimize}
                                    disabled={optimizing || !resumeText.trim()}
                                    className="absolute bottom-6 right-6 bg-white text-slate-900 font-black uppercase tracking-[0.2em] px-10 py-5 rounded-2xl hover:bg-primary hover:text-white transition-all shadow-xl active:scale-95 disabled:opacity-50"
                                >
                                    {optimizing ? 'Analyzing Patterns...' : 'Revitalize Resume'}
                                </button>
                            </div>
                        </div>

                        <AnimatePresence mode="wait">
                            {optimizedData && (
                                <motion.div
                                    initial={{ x: 50, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    exit={{ x: 50, opacity: 0 }}
                                    className="lg:w-[450px] bg-white/5 backdrop-blur-3xl p-10 rounded-[3.5rem] border border-white/10 shadow-2xl"
                                >
                                    <div className="flex justify-between items-center mb-8">
                                        <h4 className="text-2xl font-black flex items-center gap-3">
                                            <TrendingUp size={24} className="text-primary" /> Impact
                                        </h4>
                                        <div className="bg-primary/20 text-primary px-4 py-1.5 rounded-full text-xs font-black border border-primary/20">
                                            SCORE: {optimizedData.impact_score}%
                                        </div>
                                    </div>
                                    <div className="space-y-4 mb-8">
                                        {optimizedData.improvements.slice(0, 4).map((kw, i) => (
                                            <div key={i} className="bg-white/5 px-6 py-4 rounded-2xl border border-white/5 font-black text-sm tracking-wide flex items-center gap-3">
                                                <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                                                {kw}
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-slate-400 text-sm font-medium italic border-t border-white/5 pt-6 leading-relaxed">
                                        "{optimizedData.improved_text.substring(0, 150)}..."
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </section>

            {/* URL Scanner Section */}
            <section className="matte-card p-12 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-64 h-64 bg-slate-50 rounded-full -ml-32 -mt-32 blur-[80px]"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-5 mb-10">
                        <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-lg">
                            <Search size={28} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Identity & Link Verification</h2>
                            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Real-time risk assessment for third-party job listings</p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                        <input
                            type="text"
                            className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-[2rem] py-6 px-10 outline-none focus:border-primary/20 transition-all font-bold text-slate-700 shadow-inner"
                            placeholder="Enter LinkedIn, Indeed, or any job URL..."
                            value={scanUrl}
                            onChange={(e) => setScanUrl(e.target.value)}
                        />
                        <button
                            onClick={handleScanUrl}
                            disabled={scanning}
                            className="bg-slate-900 text-white px-12 py-6 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-primary transition-all shadow-xl active:scale-95"
                        >
                            {scanning ? 'Verifying...' : 'Analyze Safety'}
                        </button>
                    </div>

                    <AnimatePresence>
                        {scanResult && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className={`mt-10 p-8 rounded-[2.5rem] border-4 bg-white/50 ${scanResult.risk_level === 'High' ? 'border-red-100' : 'border-slate-50'}`}
                            >
                                <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className={`w-3 h-3 rounded-full ${scanResult.risk_level === 'High' ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
                                            <span className="font-black uppercase tracking-widest text-sm text-slate-400">Security Clearance: {scanResult.risk_level}</span>
                                        </div>
                                        <h3 className="text-2xl font-black text-slate-800 break-all">{new URL(scanResult.url).hostname}</h3>
                                    </div>
                                    <div className="text-center px-10 py-6 bg-white rounded-3xl shadow-sm border border-slate-100 min-w-[200px]">
                                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-2">Trust Rating</div>
                                        <div className={`text-5xl font-black ${scanResult.domain_trust > 0.7 ? 'text-green-500' : 'text-slate-800'}`}>
                                            {(scanResult.domain_trust * 100).toFixed(0)}%
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </section>

            {/* AI Insights Section */}
            <section className="glass p-12 rounded-[3.5rem] bg-white shadow-xl relative overflow-hidden">
                <div className="absolute bottom-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mb-32 blur-[80px]"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-5 mb-10">
                        <div className="bg-primary/10 text-primary p-4 rounded-2xl">
                            <HelpCircle size={32} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-slate-800 tracking-tight">AI Interview Prep</h2>
                            <p className="text-slate-500 font-medium text-sm">Targeted questions identified from recent employer sessions</p>
                        </div>
                    </div>

                    {suggestedQuestions.length > 0 ? (
                        <div className="grid md:grid-cols-2 gap-6">
                            {suggestedQuestions.slice(0, 4).map((q) => (
                                <motion.div
                                    key={q.id}
                                    whileHover={{ y: -5 }}
                                    className="bg-slate-50 p-8 rounded-3xl border border-slate-100 flex items-start gap-6 group hover:bg-white hover:shadow-xl transition-all duration-300"
                                >
                                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 group-hover:bg-primary transition-colors">
                                        <MessageSquare size={20} className="text-primary group-hover:text-white" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-2.5 py-1 rounded-lg">
                                                {q.category}
                                            </span>
                                        </div>
                                        <p className="text-slate-800 font-bold leading-snug text-lg">{q.question_text}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center p-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                            <p className="text-slate-400 font-black uppercase tracking-widest">Awaiting Industry Data Patterns...</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Jobs Section */}
            <section className="pt-10">
                <div className="flex items-center justify-between mb-12">
                    <div>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Verified Marketplace</h2>
                        <p className="text-slate-500 font-medium">Opportunities scanned and authenticated by our security engine</p>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {jobs.map(job => (
                        <motion.div
                            key={job.id}
                            whileHover={{ y: -10 }}
                            className="bg-white p-10 rounded-[3.5rem] shadow-sm border border-slate-100 hover:shadow-2xl transition-all duration-500 cursor-pointer group"
                        >
                            <div className="flex justify-between items-start mb-8">
                                <div className="bg-slate-900 text-white p-5 rounded-3xl shadow-lg group-hover:bg-primary transition-all duration-300">
                                    <ShieldCheck size={32} />
                                </div>
                                <div className="bg-green-50 text-green-600 text-[10px] font-black px-4 py-2 rounded-2xl uppercase tracking-[0.15em] border border-green-100">
                                    Verified
                                </div>
                            </div>

                            <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight group-hover:text-primary transition-colors">{job.title}</h3>
                            <div className="flex flex-col gap-1 mb-8">
                                <div className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest text-primary">
                                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                                    {job.legal_name || job.employer_name || 'Strategic Partner'}
                                </div>
                                {job.address && (
                                    <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase truncate">
                                        <MapPin size={10} /> {job.address}
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-4 mb-10">
                                <span className="bg-slate-50 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 border border-slate-100">
                                    {job.salary_range}
                                </span>
                                <span className="bg-slate-50 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 border border-slate-100">
                                    Remote
                                </span>
                                {job.legal_name && (
                                    <span className="bg-green-50 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-green-600 border border-green-100 flex items-center gap-1">
                                        <ShieldCheck size={10} /> GST Verified
                                    </span>
                                )}
                            </div>

                            <button
                                onClick={() => handleApply(job)}
                                className="w-full bg-slate-100 text-slate-900 font-black uppercase tracking-[0.2em] py-5 rounded-[2rem] flex items-center justify-center gap-3 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm active:scale-95"
                            >
                                Apply Securely
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </motion.div>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default StudentDashboard;
