import React, { useState, useEffect } from 'react';
import { Award, Download, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axios from 'axios';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login/student');
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        // Fetch certificates for this student
        const fetchCertificates = async () => {
            try {
                // In a real app we'd use an ID, but here we use name matching as per plan
                const response = await axios.get(`http://localhost:5000/api/student/${parsedUser.studentName}`);
                if (response.data.success) {
                    setCertificates(response.data.data);
                }
            } catch (error) {
                console.error("Error fetching certificates", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCertificates();
    }, [navigate]);

    const download = (cert) => {
         // Reusing download logic - componentize later if needed
         // For now, simpler to duplicate for speed
         alert(`Downloading certificate for ${cert.certificateId}... (Check Certificate View for full download logic)`);
         navigate(`/certificate/${cert.certificateId}`);
    };

    if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900">
            <Navbar />

            <div className="max-w-6xl mx-auto p-6">
                 <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-10 mb-8 border-l-4 border-l-blue-500">
                    <h1 className="text-4xl font-black text-white mb-2">Welcome, {user?.studentName}!</h1>
                    <p className="text-gray-400 text-lg">You have <span className="text-blue-400 font-bold">{certificates.length}</span> active certifications.</p>
                 </div>

                 <div className="grid gap-6">
                 {certificates.length > 0 ? (
                    certificates.map(cert => (
                        <div key={cert.certificateId} className="group bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-6 shadow-xl hover:bg-white/5 transition-all flex flex-col md:flex-row items-center justify-between gap-6 border-l-4 border-l-indigo-500/0 hover:border-l-indigo-500">
                            <div className="flex items-center gap-6 w-full">
                                <div className="bg-gradient-to-br from-blue-500 to-indigo-500 p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                                    <Award className="text-white" size={32} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-2xl font-black text-white mb-1 uppercase tracking-wide">{cert.domain}</h3>
                                    <div className="flex flex-wrap gap-4 text-sm text-gray-400 font-bold">
                                        <span className="bg-blue-500/10 px-3 py-1 rounded-lg border border-blue-500/20">ID: {cert.certificateId}</span>
                                        <span className="bg-white/5 px-3 py-1 rounded-lg border border-white/10 italic">Issued: {cert.issueDate}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 w-full md:w-auto">
                                <div className="hidden lg:block text-right mr-4">
                                     <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Duration</p>
                                     <p className="text-sm font-bold text-gray-300">{cert.startDate} - {cert.endDate}</p>
                                </div>
                                <button
                                    onClick={() => download(cert)}
                                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-indigo-500/50 transition-all hover:scale-105 cursor-pointer whitespace-nowrap"
                                >
                                    <Download size={20} />
                                    View & Download
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-12 text-center">
                        <h3 className="text-3xl font-black text-white mb-4">No Certificates Found</h3>
                        <p className="text-xl text-gray-400">If you believe this is an error, please contact the administrator.</p>
                    </div>
                )}
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
