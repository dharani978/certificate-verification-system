import React, { useState } from 'react';
import { Search, Shield, Zap, FileText, Sparkles, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axios from 'axios';

const Home = () => {
  const [searchId, setSearchId] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!searchId.trim()) return;
    
    setLoading(true);
    try {
        // Direct basic search check - in a real app might want to ping backend
        // For now, navigating to the certificate view which will do the fetching
      navigate(`/certificate/${searchId}`);
    } catch (error) {
      alert('Error searching for certificate');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-gradient-to-br from-blue-50/50 via-white to-slate-100 dark:from-slate-950 dark:via-blue-950/20 dark:to-black relative overflow-hidden transition-colors duration-300">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[10%] w-[40rem] h-[40rem] bg-blue-400/10 dark:bg-blue-600/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[40rem] h-[40rem] bg-indigo-400/10 dark:bg-indigo-600/10 rounded-full blur-[120px] animate-pulse"></div>
      </div>

      <Navbar />
      
      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-20 pb-20">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-500/10 px-6 py-2 rounded-full border border-blue-200 dark:border-blue-500/20 mb-6">
            <Sparkles className="text-blue-600 dark:text-blue-400" size={20} />
            <span className="text-blue-800 dark:text-blue-300 font-semibold">Next-Gen Verification</span>
          </div>
          <h2 className="text-6xl md:text-8xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent mb-6">
            Verify Certificates
          </h2>
          <p className="text-2xl text-slate-600 dark:text-slate-300 font-medium">
            Instant verification powered by modern tech
          </p>
        </div>

        <div className="max-w-2xl mx-auto bg-white/70 dark:bg-slate-900/40 backdrop-blur-2xl rounded-3xl border border-slate-200 dark:border-white/5 shadow-2xl p-8 transition-all">
          <div className="text-center mb-8">
            <div className="inline-block bg-gradient-to-br from-blue-600 to-indigo-700 p-5 rounded-2xl shadow-lg mb-4">
              <Search className="text-white" size={52} />
            </div>
            <h3 className="text-3xl font-black text-slate-800 dark:text-white mb-2">
              Search Your Certificate
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              Enter certificate ID for instant verification
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-600 dark:text-gray-300 mb-2">Certificate ID</label>
              <input 
                type="text" 
                value={searchId} 
                onChange={e => setSearchId(e.target.value)} 
                onKeyPress={e => e.key === 'Enter' && handleSearch()} 
                placeholder="e.g., CERT001" 
                className="w-full px-6 py-4 bg-slate-100 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-white/5 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-lg font-semibold"
              />
            </div>
            <button 
              onClick={handleSearch} 
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-black text-lg hover:shadow-2xl hover:shadow-blue-500/40 transition-all hover:scale-105 disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Searching...' : 'Search Certificate'}
            </button>
          </div>

          <div className="mt-6 p-5 bg-blue-50 dark:bg-slate-800/50 border border-blue-100 dark:border-white/5 rounded-xl">
            <p className="text-sm font-bold text-blue-600 dark:text-slate-400 text-center">
              Demo IDs: CERT001 to CERT100
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-20">
          <div className="bg-white/50 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-2xl border border-slate-200 dark:border-white/5 hover:border-blue-500/30 transition-all hover:scale-105">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
              <Shield className="text-white" size={32} />
            </div>
            <h4 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Secure</h4>
            <p className="text-slate-500 dark:text-slate-400">Military-grade encryption</p>
          </div>
          <div className="bg-white/50 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-2xl border border-slate-200 dark:border-white/5 hover:border-indigo-500/30 transition-all hover:scale-105">
            <div className="bg-gradient-to-br from-indigo-500 to-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
              <Zap className="text-white" size={32} />
            </div>
            <h4 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Instant</h4>
            <p className="text-slate-500 dark:text-slate-400">Real-time verification</p>
          </div>
          <div className="bg-white/50 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-2xl border border-slate-200 dark:border-white/5 hover:border-blue-700/30 transition-all hover:scale-105">
            <div className="bg-gradient-to-br from-blue-700 to-slate-800 w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
              <FileText className="text-white" size={32} />
            </div>
            <h4 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Verified</h4>
            <p className="text-slate-500 dark:text-slate-400">Authenticated data</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
