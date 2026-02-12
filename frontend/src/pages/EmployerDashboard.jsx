import React, { useState, useEffect } from 'react';
import { Plus, ShieldCheck, Briefcase, MessageSquare, ArrowRight } from 'lucide-react';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const EmployerDashboard = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [interviews, setInterviews] = useState([]);
    const [newJob, setNewJob] = useState({ title: '', description: '', salary_range: '' });

    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000); // Poll every 5 seconds
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const profileRes = await api.get('/employer/profile-me');
            setProfile(profileRes.data);

            // Fetch Jobs
            const jobsRes = await api.get('/job/list/verified');
            setJobs(jobsRes.data);

            // Fetch Active Interviews
            const intRes = await api.get(`/interview/list/active?employer_email=${user.email}`);
            setInterviews(intRes.data);

        } catch (err) {
            console.error(err);
        }
    };

    const handlePostJob = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/job/create', newJob);
            setJobs([res.data, ...jobs]);
            setNewJob({ title: '', description: '', salary_range: '' });
        } catch (err) {
            alert('Error posting job');
        }
    };

    return (
        <div className="space-y-12 max-w-7xl mx-auto pt-32 px-6 pb-20">
            {/* Header Section */}
            <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-2">{profile?.legal_name || profile?.company_name || 'Employer Console'}</h1>
                    <p className="text-slate-400 font-medium text-lg">{profile?.address || 'Manage strategic talent & monitor institutional trust'}</p>
                </div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass px-10 py-6 rounded-[2.5rem] flex items-center gap-6 border-2 border-primary/20 bg-white/50 backdrop-blur-xl shadow-xl"
                >
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Institutional Integrity</p>
                        <p className="text-4xl font-black text-slate-900">{profile?.trust_score ?? 0}%</p>
                    </div>
                    <div className="bg-primary/10 p-4 rounded-2xl">
                        <ShieldCheck className="text-primary w-8 h-8" />
                    </div>
                </motion.div>
            </header>

            <div className="grid lg:grid-cols-12 gap-12">
                <div className="lg:col-span-8 space-y-10">
                    {/* Live Interview Requests */}
                    <section className="matte-card p-10 bg-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                        <div className="relative z-10">
                            <h2 className="text-2xl font-black text-slate-800 mb-8 flex items-center gap-3">
                                <MessageSquare size={24} className="text-primary" />
                                Active Engagement Requests
                            </h2>
                            <div className="space-y-6">
                                {interviews.length > 0 ? interviews.map(int => (
                                    <motion.div
                                        key={int.room_id}
                                        whileHover={{ x: 10 }}
                                        className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-2xl transition-all duration-300"
                                    >
                                        <div>
                                            <h3 className="text-xl font-black text-slate-800 mb-1">{int.student_name}</h3>
                                            <p className="text-sm text-slate-400 font-bold">{int.student_email}</p>
                                            <div className="flex gap-4 mt-4">
                                                <span className="text-[9px] font-black uppercase tracking-widest bg-white border border-slate-200 px-3 py-1 rounded-lg text-slate-500">
                                                    Session: {int.room_id.substring(0, 8)}
                                                </span>
                                                <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg ${int.risk_score < 0.3 ? 'bg-secondary/10 text-secondary' : 'bg-red-50 text-red-500'}`}>
                                                    Identity Risk: {(int.risk_score * 100).toFixed(0)}%
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-3">
                                            <button
                                                onClick={() => navigate(`/interview/${int.room_id}`)}
                                                className="bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] px-6 py-4 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95"
                                            >
                                                Identity Handshake <ArrowRight size={14} />
                                            </button>
                                            <button
                                                onClick={async () => {
                                                    const qs = prompt("Enter your interview questions for the AI, separated by semicolons (e.g. Tell me about your React experience; Why do you want this role?):");
                                                    if (!qs) return;
                                                    const questionList = qs.split(';').map(q => q.trim()).filter(q => q);
                                                    try {
                                                        await api.post(`/interview/delegate-ai/${int.room_id}`, { questions: questionList });
                                                        alert("Interview successfully delegated to Neural Baseline AI.");
                                                        fetchData();
                                                    } catch (err) {
                                                        alert("Failed to delegate to AI.");
                                                    }
                                                }}
                                                className="bg-primary/10 text-primary font-black uppercase tracking-widest text-[10px] px-6 py-4 rounded-xl hover:bg-primary/20 transition-all flex items-center justify-center gap-2 border border-primary/20 shadow-sm active:scale-95"
                                            >
                                                Neural Proxy (AI) <ShieldCheck size={14} />
                                            </button>
                                        </div>
                                    </motion.div>
                                )) : (
                                    <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100">
                                        <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-xs">No pending identity handshakes.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Active Postings */}
                    <section className="glass p-10 rounded-[3rem] bg-white border border-slate-100">
                        <h2 className="text-2xl font-black text-slate-800 mb-8 flex items-center gap-3">
                            <Briefcase size={24} className="text-primary" />
                            Authenticated Listings
                        </h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            {jobs.map(job => (
                                <div key={job.id} className="bg-slate-50 p-8 rounded-3xl border border-slate-100 group hover:border-primary/20 transition-all">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className={`p-3 rounded-xl ${job.is_verified ? 'bg-secondary/10 text-secondary' : 'bg-red-50 text-red-400'}`}>
                                            <ShieldCheck size={20} />
                                        </div>
                                        <span className="text-[9px] font-black uppercase tracking-widest opacity-40">Verified Pool</span>
                                    </div>
                                    <h3 className="text-lg font-black text-slate-800 mb-2 leading-tight">{job.title}</h3>
                                    <p className="text-slate-400 text-sm font-medium line-clamp-2 mb-6 leading-relaxed">{job.description}</p>
                                    <div className="flex items-center justify-between pt-6 border-t border-slate-200/50">
                                        <span className="text-[10px] font-black text-slate-400 uppercase">Risk: {(job.scam_probability * 100).toFixed(0)}%</span>
                                        <button className="text-slate-300 hover:text-red-500 transition-colors">
                                            <Plus size={18} className="rotate-45" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    {/* Post Job Form */}
                    <section className="bg-slate-900 p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden text-white">
                        <div className="absolute bottom-0 right-0 w-48 h-48 bg-primary/10 rounded-full -mr-24 -mb-24 blur-3xl"></div>
                        <h2 className="text-2xl font-black mb-8 tracking-tight">Deploy Listing</h2>
                        <form onSubmit={handlePostJob} className="space-y-6">
                            <div className="group">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 px-1">Job Title</label>
                                <input
                                    className="w-full bg-white/5 border-2 border-white/10 rounded-2xl py-4 px-6 focus:border-primary/50 focus:bg-white/10 outline-none transition-all font-bold text-white placeholder:text-slate-700 shadow-inner"
                                    placeholder="e.g. Lead Product Designer"
                                    value={newJob.title}
                                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="group">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 px-1">Engagement Specs</label>
                                <textarea
                                    className="w-full bg-white/5 border-2 border-white/10 rounded-2xl py-4 px-6 focus:border-primary/50 focus:bg-white/10 outline-none transition-all font-bold text-white placeholder:text-slate-700 shadow-inner min-h-[150px]"
                                    placeholder="Define the role expectations..."
                                    value={newJob.description}
                                    onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="group">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 px-1">Compensation (Range)</label>
                                <input
                                    className="w-full bg-white/5 border-2 border-white/10 rounded-2xl py-4 px-6 focus:border-primary/50 focus:bg-white/10 outline-none transition-all font-bold text-white placeholder:text-slate-700 shadow-inner"
                                    placeholder="e.g. $140k - $190k"
                                    value={newJob.salary_range}
                                    onChange={(e) => setNewJob({ ...newJob, salary_range: e.target.value })}
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-white text-slate-900 font-black uppercase tracking-[0.2em] py-5 rounded-2xl shadow-xl hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-3 active:scale-95 group"
                            >
                                <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                                <span className="text-xs">Publish Asset</span>
                            </button>
                        </form>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default EmployerDashboard;
