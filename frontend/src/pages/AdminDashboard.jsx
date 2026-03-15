import React, { useState, useEffect } from 'react';
import { Upload, Shield, FileSpreadsheet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axios from 'axios';
import * as XLSX from 'xlsx';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ totalCertificates: 0, activeStudents: 0 });
    const [certificates, setCertificates] = useState([]);
    const [uploading, setUploading] = useState(false);
    
    // Form state
    const [newCert, setNewCert] = useState({
        studentName: '',
        domain: '',
        startDate: '',
        endDate: '',
        issueDate: ''
    });

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser || JSON.parse(storedUser).username !== 'admin') {
           navigate('/login/admin');
        } else {
            fetchStats();
        }
    }, [navigate]);

    const fetchStats = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/admin/stats');
            if (response.data.success) {
                setStats(response.data.stats);
                setCertificates(response.data.recentCertificates);
            }
        } catch (error) {
            console.error("Error fetching admin stats", error);
        }
    };

    const handleAddCertificate = async () => {
        if (!newCert.studentName || !newCert.domain || !newCert.startDate || !newCert.endDate || !newCert.issueDate) {
            alert('Please fill all fields!');
            return;
        }

        try {
            const response = await axios.post('http://localhost:5000/api/certificates', newCert);
            if (response.data.success) {
                alert('Certificate added successfully!');
                setNewCert({
                    studentName: '',
                    domain: '',
                    startDate: '',
                    endDate: '',
                    issueDate: ''
                });
                fetchStats(); // Refresh list
            }
        } catch (error) {
            alert('Error adding certificate');
        }
    };

    const handleBulkUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const reader = new FileReader();
        
        reader.onload = async (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);
                console.log("Raw Excel Data:", data);

                if (data.length === 0) {
                    alert("The uploaded Excel file is empty!");
                    return;
                }

                // Header validation helper
                const cleanKey = (key) => String(key).trim().toLowerCase();
                const findValue = (row, ...options) => {
                    const foundKey = Object.keys(row).find(k => options.includes(cleanKey(k)));
                    return foundKey ? row[foundKey] : undefined;
                };

                // Helper to format Excel dates (Excel stores dates as numbers)
                const formatDate = (val) => {
                    if (typeof val === 'number') {
                        const jsDate = new Date(Math.round((val - 25569) * 864e5));
                        return jsDate.toISOString().split('T')[0];
                    }
                    return val;
                };

                // Map Excel keys to our API keys if they differ
                const formattedData = data.map(row => ({
                    studentName: findValue(row, 'student name', 'studentname', 'name'),
                    domain: findValue(row, 'domain', 'program'),
                    startDate: formatDate(findValue(row, 'start date', 'startdate', 'start')),
                    endDate: formatDate(findValue(row, 'end date', 'enddate', 'end')),
                    issueDate: formatDate(findValue(row, 'issue date', 'issuedate', 'date'))
                }));

                console.log("Formatted Data for Upload:", formattedData);

                // Check for missing required fields in first row
                const sample = formattedData[0];
                if (!sample.studentName || !sample.domain) {
                    alert("Headers not recognized! Please ensure columns are named 'Student Name' and 'Domain'. Check console for raw data.");
                    console.log("First row after mapping:", sample);
                    return;
                }

                const response = await axios.post('http://localhost:5000/api/certificates/bulk', formattedData);
                
                if (response.data.success) {
                    alert(`Successfully imported ${response.data.count} certificates!`);
                    fetchStats();
                }
            } catch (error) {
                console.error("Bulk upload error:", error);
                alert("Error parsing or uploading file. Ensure column names match: 'Student Name', 'Domain', 'Start Date', 'End Date', 'Issue Date'.");
            } finally {
                setUploading(false);
                e.target.value = ''; // Reset input
            }
        };

        reader.readAsBinaryString(file);
    };


    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <Navbar />

            <div className="max-w-7xl mx-auto p-6">
                <div className="grid sm:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-rose-500/20 to-orange-500/20 backdrop-blur-xl border border-white/10 p-8 rounded-2xl hover:scale-105 transition-all">
                        <p className="text-gray-400 text-sm font-bold mb-2">Total Certificates</p>
                        <p className="text-5xl font-black text-white">{stats.totalCertificates}</p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-500/20 to-amber-500/20 backdrop-blur-xl border border-white/10 p-8 rounded-2xl hover:scale-105 transition-all">
                        <p className="text-gray-400 text-sm font-bold mb-2">Active Students</p>
                        <p className="text-5xl font-black text-white">{stats.activeStudents}</p>
                    </div>
                    <div className="bg-gradient-to-br from-rose-500/20 to-pink-500/20 backdrop-blur-xl border border-white/10 p-8 rounded-2xl hover:scale-105 transition-all">
                        <p className="text-gray-400 text-sm font-bold mb-2">Verified</p>
                        <p className="text-5xl font-black text-white">{stats.totalCertificates}</p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-8 mb-8">
                    {/* Bulk Upload Section */}
                    <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
                        <h3 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                            <FileSpreadsheet className="text-green-400" size={32} />
                            Bulk Import (Excel)
                        </h3>
                        <p className="text-gray-400 mb-6">
                            Upload an Excel file (.xlsx) with columns: <br/>
                            <code className="text-green-300">Student Name, Domain, Start Date, End Date, Issue Date</code>
                        </p>
                        
                        <div className="relative">
                            <input
                                type="file"
                                accept=".xlsx, .xls"
                                onChange={handleBulkUpload}
                                className="hidden"
                                id="bulk-upload-input"
                                disabled={uploading}
                            />
                            <label
                                htmlFor="bulk-upload-input"
                                className={`w-full border-2 border-dashed border-white/20 rounded-2xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-green-500/50 hover:bg-green-500/5 transition-all ${uploading ? 'opacity-50 cursor-wait' : ''}`}
                            >
                                <Upload size={48} className="text-green-400" />
                                <span className="text-xl font-bold text-white">
                                    {uploading ? 'Processing...' : 'Click to Upload Excel'}
                                </span>
                            </label>
                        </div>
                    </div>

                    {/* Manual Entry Section */}
                    <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
                        <h3 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                            <Upload className="text-rose-400" size={32} />
                            Add Single Certificate
                        </h3>
                        <div className="grid gap-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Student Name</label>
                                    <input
                                        type="text"
                                        value={newCert.studentName}
                                        onChange={e => setNewCert({ ...newCert, studentName: e.target.value })}
                                        placeholder="John Doe"
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-600 focus:border-rose-500 focus:outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Domain</label>
                                    <input
                                        type="text"
                                        value={newCert.domain}
                                        onChange={e => setNewCert({ ...newCert, domain: e.target.value })}
                                        placeholder="Web Dev"
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-600 focus:border-rose-500 focus:outline-none transition-all"
                                    />
                                </div>
                            </div>
                            <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Start</label>
                                    <input
                                        type="date"
                                        value={newCert.startDate}
                                        onChange={e => setNewCert({ ...newCert, startDate: e.target.value })}
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:border-rose-500 focus:outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">End</label>
                                    <input
                                        type="date"
                                        value={newCert.endDate}
                                        onChange={e => setNewCert({ ...newCert, endDate: e.target.value })}
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:border-rose-500 focus:outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Issue</label>
                                    <input
                                        type="date"
                                        value={newCert.issueDate}
                                        onChange={e => setNewCert({ ...newCert, issueDate: e.target.value })}
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:border-rose-500 focus:outline-none transition-all"
                                    />
                                </div>
                            </div>
                            <button
                                onClick={handleAddCertificate}
                                className="mt-4 bg-gradient-to-r from-rose-500 to-orange-500 text-white py-3 rounded-xl font-black text-lg hover:shadow-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Upload size={20} />
                                Add Certificate
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
                    <h3 className="text-3xl font-black text-white mb-6">Recent Certificates</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-gray-400 font-bold">ID</th>
                                    <th className="text-left p-4 text-gray-400 font-bold">Name</th>
                                    <th className="text-left p-4 text-gray-400 font-bold">Domain</th>
                                </tr>
                            </thead>
                            <tbody>
                                {certificates.map(c => (
                                    <tr key={c.certificateId} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-4 text-orange-400 font-bold">{c.certificateId}</td>
                                        <td className="p-4 text-white font-semibold">{c.studentName}</td>
                                        <td className="p-4 text-gray-300">{c.domain}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <p className="text-center mt-6 text-gray-400 font-semibold">
                            Showing latest 10 certificates
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
