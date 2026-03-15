import React, { useState } from 'react';
import { Shield, Users, Eye, EyeOff } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const { type } = useParams(); // 'student' or 'admin'
    const navigate = useNavigate();
    const isStudent = type === 'student';

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/api/login', {
                type,
                username,
                password
            });

            if (response.data.success) {
                const { user, token } = response.data;
                localStorage.setItem('user', JSON.stringify(user));
                localStorage.setItem('token', token);
                
                if (isStudent) {
                    navigate('/dashboard/student');
                } else {
                    navigate('/dashboard/admin');
                }
            }
        } catch (error) {
            alert(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const gradientStart = isStudent ? 'from-blue-50 dark:from-blue-950/40' : 'from-slate-50 dark:from-slate-950';
    const gradientVia = isStudent ? 'via-white dark:via-slate-900' : 'via-white dark:via-blue-950/20';
    const gradientEnd = 'to-slate-100 dark:to-black';

    const iconColor = isStudent ? 'from-blue-500 to-indigo-600' : 'from-slate-600 to-slate-800';
    const titleGradient = isStudent ? 'from-blue-600 to-indigo-600' : 'from-slate-700 to-slate-900 dark:from-slate-200 dark:to-slate-400';
    const buttonGradient = isStudent ? 'from-blue-600 to-indigo-600' : 'from-slate-700 to-slate-900';
    const buttonShadow = isStudent ? 'shadow-blue-500/30' : 'shadow-slate-500/20';
    const ringColor = isStudent ? 'focus:ring-blue-500/30' : 'focus:ring-slate-500/30';
    const borderColor = isStudent ? 'focus:border-blue-500' : 'focus:border-slate-500';
    const placeholderColor = isStudent ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400';
    const boxBorder = isStudent ? 'border-blue-200 dark:border-blue-500/20' : 'border-slate-200 dark:border-white/5';
    const boxBg = isStudent ? 'bg-blue-50 dark:bg-blue-500/5' : 'bg-slate-50 dark:bg-white/5';


    return (
        <div className={`min-h-screen bg-gradient-to-br ${gradientStart} ${gradientVia} ${gradientEnd} flex items-center justify-center p-4 transition-colors duration-300`}>
            <div className="bg-white/80 dark:bg-slate-900/40 backdrop-blur-2xl rounded-3xl border border-slate-200 dark:border-white/5 p-10 max-w-md w-full shadow-2xl transition-all">
                <div className="text-center mb-8">
                    <div className={`inline-block bg-gradient-to-br ${iconColor} p-5 rounded-2xl shadow-lg mb-4`}>
                        {isStudent ? <Users className="text-white" size={56} /> : <Shield className="text-white" size={56} />}
                    </div>
                    <h2 className={`text-4xl font-black bg-gradient-to-r ${titleGradient} bg-clip-text text-transparent mb-2`}>
                        {isStudent ? 'Student Portal' : 'Admin Portal'}
                    </h2>
                    <p className="text-slate-500 dark:text-gray-400">
                        {isStudent ? 'Access your certificates' : 'Secure administrator access'}
                    </p>
                </div>
                <div className="space-y-5">
                    <input
                        type="text"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        placeholder={isStudent ? "Student Name (e.g., John Doe)" : "Username"}
                        className={`w-full px-5 py-4 bg-slate-100 dark:bg-emerald-900/20 border-2 border-slate-200 dark:border-white/5 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-emerald-800 ${borderColor} focus:outline-none focus:ring-2 ${ringColor} transition-all font-semibold`}
                    />
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            onKeyPress={e => e.key === 'Enter' && handleLogin()}
                            placeholder="Password"
                            className={`w-full px-5 py-4 bg-slate-100 dark:bg-emerald-900/20 border-2 border-slate-200 dark:border-white/5 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-emerald-800 ${borderColor} focus:outline-none focus:ring-2 ${ringColor} transition-all font-semibold`}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-emerald-400 transition-colors"
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                    <button
                        onClick={handleLogin}
                        disabled={loading}
                        className={`w-full bg-gradient-to-r ${buttonGradient} text-white py-4 rounded-xl font-black text-lg hover:shadow-2xl hover:${buttonShadow} transition-all hover:scale-105 disabled:opacity-50 cursor-pointer`}
                    >
                        {loading ? 'Verifying...' : 'Access Dashboard'}
                    </button>
                </div>
                <div className={`mt-6 p-5 ${boxBg} border ${boxBorder} rounded-xl`}>
                    <p className="text-sm font-bold text-slate-600 dark:text-emerald-500/80">
                        {isStudent ? 'Demo: John Doe / user123' : 'Demo: admin / admin123'}
                    </p>
                </div>
                <div className="mt-4 text-center">
                    <p className="text-slate-600 dark:text-gray-400 text-sm">
                        Don't have an account?{' '}
                        <button onClick={() => navigate(`/signup/${type}`)} className="text-blue-600 dark:text-blue-400 font-bold hover:underline">
                            Sign up
                        </button>
                    </p>
                </div>
                <button onClick={() => navigate('/')} className={`mt-4 ${placeholderColor} font-bold w-full text-center cursor-pointer`}>
                    Back to Home
                </button>
            </div>
        </div>
    );
};

export default Login;
