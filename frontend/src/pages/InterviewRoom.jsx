import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, AlertCircle, MessageSquare, Video, Mic, XCircle, Smartphone } from 'lucide-react';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

const InterviewRoom = () => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [transcript, setTranscript] = useState([]);
    const [inputText, setInputText] = useState('');
    const [riskLevel, setRiskLevel] = useState('low'); // low, medium, high, critical
    const [cameraError, setCameraError] = useState(null);
    const [isAiMock, setIsAiMock] = useState(false);
    const [waitingTime, setWaitingTime] = useState(0);
    const [showAiPrompt, setShowAiPrompt] = useState(false);
    const [isAiTyping, setIsAiTyping] = useState(false);

    // Missing States
    const [isMicOn, setIsMicOn] = useState(true);
    const [isCameraOn, setIsCameraOn] = useState(true);
    const [localStream, setLocalStream] = useState(null);
    const [isTerminated, setIsTerminated] = useState(false);
    const [alerts, setAlerts] = useState([]);

    const scrollRef = useRef(null);
    const videoRef = useRef(null);
    const streamRef = useRef(null); // Ref to hold stream for cleanup without re-renders

    useEffect(() => {
        startVideo();

        // Signal join for employers
        if (user?.role === 'employer') {
            api.post(`/interview/join/${roomId}`);
        }

        // Timer for students to suggest AI Mock
        let interval;
        if (user?.role === 'student' && !isAiMock) {
            interval = setInterval(() => {
                setWaitingTime(prev => {
                    if (prev >= 30) {
                        setShowAiPrompt(true);
                        clearInterval(interval);
                    }
                    return prev + 1;
                });
            }, 1000);
        }

        return () => {
            stopVideo();
            if (interval) clearInterval(interval);
        };
    }, []);

    const startVideo = async () => {
        try {
            setCameraError(null);
            // Stop any existing stream first
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 1280 }, height: { ideal: 720 } },
                audio: true
            });

            streamRef.current = stream;
            setLocalStream(stream);

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error("Camera Access Error:", err);
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                setCameraError("Camera access denied. Please allow camera permissions in your browser settings.");
            } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                setCameraError("No camera found. Please connect a camera device.");
            } else {
                setCameraError("Could not access camera. Please check your device settings.");
            }
        }
    };

    const stopVideo = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
            setLocalStream(null);
        }
    };

    const toggleMic = () => {
        if (streamRef.current) {
            const audioTrack = streamRef.current.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsMicOn(audioTrack.enabled);
            }
        }
    };

    const toggleCamera = () => {
        if (streamRef.current) {
            const videoTrack = streamRef.current.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsCameraOn(videoTrack.enabled);
            }
        }
    };

    // Re-attach stream to video element if it changes (e.g. navigation back)
    useEffect(() => {
        if (videoRef.current && localStream) {
            videoRef.current.srcObject = localStream;
        }
    }, [localStream]);

    const isEmployer = user?.role === 'employer';
    const myName = user?.full_name || (isEmployer ? 'Employer' : 'Student');

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [transcript]);

    const handleSendText = async (e) => {
        if (e.key !== 'Enter' || !inputText) return;

        const newEntry = {
            sender: myName,
            text: inputText,
            timestamp: new Date().toLocaleTimeString(),
            role: user?.role
        };

        setTranscript(prev => [...prev, newEntry]);
        setInputText('');

        if (isAiMock) {
            setIsAiTyping(true);
            try {
                const res = await api.post(`/interview/ai-chat?room_id=${roomId}&student_response=${inputText}`);
                setIsAiTyping(false);
                setTranscript(prev => [...prev, {
                    sender: "Neural Interviewer (AI)",
                    text: res.data.ai_response,
                    timestamp: new Date().toLocaleTimeString(),
                    role: 'ai'
                }]);
            } catch (err) {
                console.error(err);
                setIsAiTyping(false);
            }
        } else {
            // Call Backend AI (Only for student view to protect them, or both for safety)
            try {
                const res = await api.post(`/interview/analyze-chunk?room_id=${roomId}&transcript=${inputText}&sender_role=${user?.role || 'student'}`);
                const analysis = res.data;

                if (analysis.action !== 'none') {
                    const newAlert = {
                        id: Date.now(),
                        type: analysis.action,
                        message: analysis.threats_detected.join(', '),
                        reason: analysis.risk_score > 0.8 ? 'Critical scam signatures detected.' : 'Suspicious language patterns.'
                    };
                    setAlerts([newAlert, ...alerts]);

                    if (analysis.action === 'warn') setRiskLevel('medium');
                    if (analysis.action === 'terminate') {
                        setRiskLevel('critical');
                        setTimeout(() => setIsTerminated(true), 2000);
                    }
                }
            } catch (err) {
                console.error(err);
            }
        }
    };

    const startAiInterview = async () => {
        try {
            await api.post(`/interview/start-ai-mock/${roomId}`);
            setIsAiMock(true);
            setShowAiPrompt(false);

            // Initial AI Greeting
            setIsAiTyping(true);
            const res = await api.post(`/interview/ai-chat?room_id=${roomId}`);
            setIsAiTyping(false);
            setTranscript(prev => [...prev, {
                sender: "Neural Interviewer (AI)",
                text: res.data.ai_response,
                timestamp: new Date().toLocaleTimeString(),
                role: 'ai'
            }]);
        } catch (err) {
            alert("Failed to start AI Mock Interview");
        }
    };

    const riskColors = {
        low: 'border-slate-200',
        medium: 'border-warning shadow-[0_0_20px_rgba(245,158,11,0.2)]',
        high: 'border-alert shadow-[0_0_30px_rgba(239,68,68,0.3)]',
        critical: 'border-alert bg-alert/5 ring-8 ring-alert/20'
    };

    if (isTerminated) {
        return (
            <div className="max-w-2xl mx-auto mt-20 text-center glass p-20 rounded-[3rem] border-4 border-alert">
                <XCircle size={80} className="text-alert mx-auto mb-6" />
                <h1 className="text-4xl font-black text-slate-800 mb-4">Meeting Terminated</h1>
                <p className="text-xl text-slate-500 mb-10">Our AI detected high-risk scam activity. To protect your identity and data, this session has been forced closed.</p>
                <button
                    onClick={() => navigate('/student')}
                    className="bg-primary text-white font-bold px-10 py-4 rounded-2xl hover:bg-blue-600 transition-all"
                >
                    Return to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-140px)] max-w-7xl mx-auto pt-32 px-6 pb-10 flex flex-col gap-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter flex items-center gap-4">
                        Neural Interview Environment
                        <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-3 py-1.5 rounded-full tracking-[0.2em] font-black">AI-SECURED</span>
                    </h1>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">Verified Session Protocol: {roomId.substring(0, 12)}</p>
                </div>
                <div className={`px-8 py-4 rounded-[2rem] border-2 bg-white flex items-center gap-4 font-black text-xs uppercase tracking-widest shadow-xl transition-all duration-500 ${riskLevel === 'low' ? 'border-primary/20 text-primary' : 'border-red-500 text-red-500 animate-pulse bg-red-50'}`}>
                    <Shield size={20} className={riskLevel === 'low' ? 'text-primary' : 'text-red-500'} />
                    {riskLevel === 'low' ? 'Integrity Verified' : 'Security Breach Detected'}
                </div>
            </header>

            <div className="grid lg:grid-cols-12 flex-1 gap-8 min-h-0">
                {/* Visual Feed Section */}
                <div className="lg:col-span-8 flex flex-col gap-6 h-full">
                    <div className={`flex-1 glass rounded-[3.5rem] relative overflow-hidden transition-all duration-700 border-4 bg-slate-950 shadow-2xl ${riskColors[riskLevel]}`}>
                        {/* Real Video Stream */}
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className={`w-full h-full object-cover transition-opacity duration-500 ${isCameraOn ? 'opacity-90' : 'opacity-0'}`}
                        />

                        {/* Overlays */}
                        <div className="absolute inset-x-0 top-0 p-8 flex justify-between items-start z-20">
                            <div className="bg-slate-900/60 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white/10 text-white text-[10px] font-black uppercase tracking-widest shadow-2xl">
                                {myName} <span className="text-slate-500 ml-2">Primary Uplink</span>
                            </div>
                            <div className="flex gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse shadow-[0_0_10px_rgba(220,38,38,0.8)]"></div>
                                <div className="text-white/40 text-[9px] font-bold uppercase tracking-widest">Live Metadata Encryption</div>
                            </div>
                        </div>

                        {!isCameraOn && !cameraError && (
                            <div className="absolute inset-0 flex items-center justify-center flex-col gap-6 text-slate-400 bg-slate-900/80 backdrop-blur-3xl">
                                <div className="w-32 h-32 bg-slate-800 rounded-[2.5rem] flex items-center justify-center border-4 border-slate-700 shadow-2xl">
                                    <Video size={50} className="text-slate-600" />
                                </div>
                                <p className="font-black uppercase tracking-[0.2em] text-sm">Visual Stream Terminated</p>
                            </div>
                        )}

                        {cameraError && (
                            <div className="absolute inset-0 flex items-center justify-center flex-col gap-6 text-slate-400 bg-slate-900/90 backdrop-blur-3xl p-10 text-center">
                                <div className="w-32 h-32 bg-red-500/10 rounded-[2.5rem] flex items-center justify-center border-4 border-red-500/30 shadow-2xl animate-pulse">
                                    <AlertCircle size={50} className="text-red-500" />
                                </div>
                                <div>
                                    <h3 className="font-black uppercase tracking-[0.2em] text-white text-lg mb-2">Device Access Failed</h3>
                                    <p className="font-bold text-slate-400 max-w-sm mx-auto">{cameraError}</p>
                                </div>
                                <button
                                    onClick={startVideo}
                                    className="bg-white text-slate-900 px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-transform"
                                >
                                    Retry Connection
                                </button>
                            </div>
                        )}

                        {!localStream && !cameraError && isCameraOn && (
                            <div className="absolute inset-0 flex items-center justify-center flex-col gap-6 text-slate-400">
                                <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                <p className="font-black uppercase tracking-widest text-xs">Authenticating Hardware...</p>
                            </div>
                        )}

                        {/* Controls Container */}
                        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 z-30">
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={toggleMic}
                                className={`${isMicOn ? 'bg-white text-slate-900' : 'bg-red-500 text-white'} backdrop-blur-2xl p-6 rounded-3xl shadow-2xl transition-all flex items-center justify-center`}
                            >
                                {isMicOn ? <Mic size={24} /> : <Mic size={24} className="opacity-40" />}
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={toggleCamera}
                                className={`${isCameraOn ? 'bg-white text-slate-900' : 'bg-red-500 text-white'} backdrop-blur-2xl p-6 rounded-3xl shadow-2xl transition-all flex items-center justify-center`}
                            >
                                {isCameraOn ? <Video size={24} /> : <Video size={24} className="opacity-40" />}
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate(isEmployer ? '/employer' : '/student')}
                                className="bg-red-600 text-white px-10 py-6 rounded-[2rem] shadow-2xl font-black uppercase tracking-[0.2em] text-xs flex items-center gap-4"
                            >
                                <XCircle size={20} />
                                Terminate
                            </motion.button>
                        </div>
                    </div>

                    {/* Secondary Actions */}
                    <div className="glass h-24 rounded-[2.5rem] bg-white border border-slate-100 p-4 flex items-center justify-between px-10 shadow-sm">
                        <div className="flex gap-8">
                            <button className="flex items-center gap-3 text-slate-400 hover:text-primary transition-colors font-black uppercase text-[10px] tracking-widest">
                                <Smartphone size={18} />
                                Infrastructure Share
                            </button>
                            <button className="flex items-center gap-3 text-slate-400 hover:text-primary transition-colors font-black uppercase text-[10px] tracking-widest">
                                <MessageSquare size={18} />
                                Asset Exchange
                            </button>
                        </div>
                        <div className="text-slate-300 font-bold text-[10px] tracking-tighter uppercase italic">
                            ASVIE Neural Engine v4.2.0
                        </div>
                    </div>
                </div>

                {/* Information & Analysis Side */}
                <div className="lg:col-span-4 flex flex-col gap-6 h-full min-h-0">
                    <div className="glass flex-1 rounded-[3rem] bg-white border border-slate-100 p-8 flex flex-col min-h-0 shadow-lg">
                        <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
                            <MessageSquare size={22} className="text-primary" />
                            {isAiMock ? 'Neural AI Evaluation' : 'Neural Transcript'}
                        </h2>

                        <AnimatePresence>
                            {showAiPrompt && !isAiMock && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-blue-600 rounded-3xl p-6 mb-6 shadow-2xl relative overflow-hidden"
                                >
                                    <div className="relative z-10">
                                        <h4 className="text-white font-black text-sm uppercase tracking-widest mb-2 flex items-center gap-2">
                                            <AlertCircle size={16} />
                                            Interviewer Delayed
                                        </h4>
                                        <p className="text-blue-100 text-xs font-bold leading-relaxed mb-4">
                                            The employer hasn't joined yet. You can start a neural-simulated interview to record your baseline answers for their review.
                                        </p>
                                        <button
                                            onClick={startAiInterview}
                                            className="w-full bg-white text-blue-600 font-black py-3 rounded-xl uppercase tracking-widest text-[10px] hover:bg-blue-50 transition-colors"
                                        >
                                            Start AI Mock Interview
                                        </button>
                                    </div>
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-3 custom-scrollbar">
                            {transcript.map((msg, i) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={i}
                                    className={`p-6 rounded-3xl ${msg.role === 'employer' ? 'bg-slate-900 text-white' : msg.role === 'ai' ? 'bg-blue-600 text-white' : 'bg-slate-50 border border-slate-100'}`}
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <span className={`text-[9px] font-black uppercase tracking-widest ${msg.role === 'employer' ? 'text-primary' : msg.role === 'ai' ? 'text-blue-200' : 'text-slate-400'}`}>
                                            {msg.sender === myName ? 'LOCAL_UPLINK' : msg.role === 'ai' ? 'NEURAL_SYSTEM' : 'REMOTE_FEED'}
                                        </span>
                                        <span className="text-[9px] font-bold opacity-40">{msg.timestamp}</span>
                                    </div>
                                    <p className="text-sm font-bold leading-relaxed">{msg.text}</p>
                                </motion.div>
                            ))}
                            {transcript.length === 0 && (
                                <div className="text-center py-20">
                                    <p className="text-slate-300 font-black uppercase tracking-widest text-[10px] italic">Awaiting audio signals...</p>
                                </div>
                            )}
                            {isAiTyping && (
                                <div className="p-4 bg-slate-50 rounded-2xl flex gap-2 items-center">
                                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-2 italic">Neural processing...</span>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 pt-6 border-t border-slate-100">
                            <div className="relative group">
                                <input
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[2rem] py-5 px-8 outline-none focus:border-primary/30 transition-all font-bold text-slate-700 shadow-inner"
                                    placeholder={isEmployer ? "Input directive..." : "Communicate naturally..."}
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyDown={handleSendText}
                                />
                                <div className="absolute right-6 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                            </div>
                        </div>
                    </div>

                    {/* Threat Analysis Area */}
                    <div className="flex flex-col gap-4 min-h-[180px]">
                        <AnimatePresence mode="popLayout">
                            {alerts.length > 0 ? alerts.map(alert => (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    key={alert.id}
                                    className={`p-6 rounded-[2rem] border-l-8 shadow-2xl ${alert.type === 'terminate' ? 'bg-red-50 border-red-500' : 'bg-orange-50 border-orange-400'}`}
                                >
                                    <div className="flex items-center gap-4 mb-2">
                                        <div className={`p-2 rounded-lg ${alert.type === 'terminate' ? 'bg-red-500 text-white' : 'bg-orange-400 text-white'}`}>
                                            <AlertCircle size={18} />
                                        </div>
                                        <div>
                                            <span className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-500">Security Notification</span>
                                            <h4 className={`font-black text-sm uppercase ${alert.type === 'terminate' ? 'text-red-600' : 'text-orange-600'}`}>
                                                {alert.type === 'terminate' ? 'Session Interrupted' : 'Anomalous Activity'}
                                            </h4>
                                        </div>
                                    </div>
                                    <p className="text-xs font-bold text-slate-600 leading-relaxed pl-12">{alert.reason}</p>
                                    <div className="mt-2 text-[9px] font-black text-slate-400 uppercase tracking-widest pl-12 flex items-center gap-2">
                                        <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                                        Heuristic: {alert.message}
                                    </div>
                                </motion.div>
                            )) : (
                                <div className="flex-1 rounded-[2.5rem] border-2 border-dashed border-slate-100 flex items-center justify-center p-6 text-center">
                                    <div>
                                        <Shield size={24} className="text-slate-200 mx-auto mb-3" />
                                        <p className="text-slate-300 font-black uppercase tracking-widest text-[9px]">Environment Scan Optimal</p>
                                    </div>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default InterviewRoom;
