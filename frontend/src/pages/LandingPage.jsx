import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, Briefcase, UserCircle, ArrowRight, Zap, Target, Lock } from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
    const y2 = useTransform(scrollYProgress, [0, 1], [0, -500]);
    const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

    const features = [
        {
            icon: <Shield className="text-primary" size={32} />,
            title: "GST Verified",
            desc: "Every employer is authenticated via GSTIN for absolute trust."
        },
        {
            icon: <Lock className="text-primary" size={32} />,
            title: "Neural Scan",
            desc: "AI-powered scam detection for every job listing."
        },
        {
            icon: <Zap className="text-primary" size={32} />,
            title: "Safe Interview",
            desc: "Virtual environments secured with real-time fraud monitoring."
        }
    ];

    return (
        <div ref={containerRef} className="relative bg-slate-900 overflow-x-hidden">
            {/* Hero Section */}
            <section className="relative h-screen flex items-center justify-center p-6 overflow-hidden">
                {/* Parallax Background Elements */}
                <motion.div
                    style={{ y: y1 }}
                    className="absolute top-20 left-10 w-64 h-64 bg-primary/20 rounded-full blur-[100px]"
                />
                <motion.div
                    style={{ y: y2 }}
                    className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]"
                />

                <motion.div
                    style={{ opacity }}
                    className="relative z-10 text-center max-w-4xl"
                >
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 1, ease: "circOut" }}
                        className="mb-8 inline-block"
                    >
                        <div className="bg-primary/10 border border-primary/20 px-6 py-2 rounded-full text-primary font-black text-xs uppercase tracking-[0.3em] mb-8 animate-pulse">
                            The Future of Secure Hiring
                        </div>
                    </motion.div>

                    <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter mb-8 leading-tight">
                        Hire with <span className="text-primary">Certainty.</span>
                    </h1>

                    <p className="text-xl text-slate-400 font-medium mb-12 max-w-2xl mx-auto leading-relaxed">
                        VerifiedHire is the world's first AI-secured recruitment ecosystem. We eliminate scams, verify identities, and build trust in every interaction.
                    </p>

                    <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                        <button
                            onClick={() => navigate('/login')}
                            className="bg-primary text-white font-black uppercase tracking-[0.2em] px-12 py-6 rounded-2xl flex items-center gap-4 hover:bg-blue-600 transition-all shadow-2xl shadow-primary/20 active:scale-95 group"
                        >
                            <span>Get Started</span>
                            <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                        </button>
                    </div>
                </motion.div>

                {/* Scroll Indicator */}
                <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 text-slate-500 text-xs font-black uppercase tracking-widest"
                >
                    Scroll to Explore
                </motion.div>
            </section>

            {/* Feature Section */}
            <section className="relative py-32 px-6 bg-slate-950">
                <div className="max-w-7xl mx-auto">
                    <div className="grid md:grid-cols-3 gap-12">
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ y: 50, opacity: 0 }}
                                whileInView={{ y: 0, opacity: 1 }}
                                transition={{ delay: i * 0.2 }}
                                viewport={{ once: true }}
                                className="bg-white/5 p-10 rounded-[3rem] border border-white/5 hover:bg-white/10 transition-all group"
                            >
                                <div className="bg-white/5 p-5 rounded-2xl w-fit mb-8 group-hover:scale-110 transition-transform">
                                    {f.icon}
                                </div>
                                <h3 className="text-2xl font-black text-white mb-4 tracking-tight">{f.title}</h3>
                                <p className="text-slate-400 font-medium leading-relaxed">{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-32 px-6 relative">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-5xl md:text-7xl font-black text-white mb-12 tracking-tighter">
                        Ready to join the <span className="text-primary">Trusted</span> network?
                    </h2>
                    <button
                        onClick={() => navigate('/register')}
                        className="bg-white text-slate-900 font-black uppercase tracking-[0.2em] px-16 py-7 rounded-2xl hover:bg-primary hover:text-white transition-all shadow-2xl active:scale-95"
                    >
                        Create Verified Account
                    </button>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;
