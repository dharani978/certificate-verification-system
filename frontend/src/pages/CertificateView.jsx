import React, { useState, useEffect } from 'react';
import { Award, Download } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { QRCodeCanvas } from 'qrcode.react';

const CertificateView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [certificate, setCertificate] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCertificate = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/certificates/${id}`);
                if (response.data.success) {
                    setCertificate(response.data.data);
                }
            } catch (err) {
                setError('Certificate not found.');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchCertificate();
        }
    }, [id]);

    const download = () => {
        const input = document.getElementById('certificate-download');
        
        if (!input) {
            alert("Error: Certificate element not found.");
            return;
        }

        // Temporarily remove transform/scale for capture
        const originalStyle = input.style.cssText;
        input.style.transform = "none";
        
        console.log("Capturing canvas...");
        html2canvas(input, { 
            scale: 2, 
            useCORS: true,
            allowTaint: true
        }).then((canvas) => {
            try {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF({
                    orientation: 'landscape',
                    unit: 'mm',
                    format: 'a4'
                });
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();
                
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                pdf.save(`Certificate_${certificate.certificateId}.pdf`);
                
                // Restore style
                input.style.cssText = originalStyle;
            } catch (pdfErr) {
                console.error("PDF construction error:", pdfErr);
                alert("PDF creation failed after capture: " + pdfErr.message);
                input.style.cssText = originalStyle;
            }
        }).catch(err => {
            console.error("Canvas capture error:", err);
            alert("Canvas capture failed: " + err.message);
            input.style.cssText = originalStyle;
        });
    };

    const shareToLinkedIn = () => {
        const url = `http://localhost:5173/certificate/${certificate.certificateId}`; // Replace with real domain in prod
        const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=Internship%20in%20${encodeURIComponent(certificate.domain)}&organizationName=Certificate%20Verification%20System&issueYear=${certificate.issueDate.split('-')[0]}&issueMonth=${certificate.issueDate.split('-')[1]}&certUrl=${encodeURIComponent(url)}&certId=${certificate.certificateId}`;
        window.open(linkedInUrl, '_blank');
    };

    if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>;

    if (error) {
        return (
            <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
                <div className="bg-red-500/10 border border-red-500 text-red-500 p-6 rounded-xl text-center">
                    <h2 className="text-2xl font-bold mb-2">Error</h2>
                    <p>{error}</p>
                </div>
                <button onClick={() => navigate('/')} className="mt-8 text-gray-400 hover:text-white underline">
                    Return to Home
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-pink-900 p-6 flex flex-col items-center justify-center">
            <div className="max-w-5xl w-full">
                <button onClick={() => navigate('/')} className="mb-6 bg-white/10 hover:bg-white/20 backdrop-blur-xl text-white px-6 py-3 rounded-xl font-bold border border-white/10 transition-all cursor-pointer">
                    Back to Search
                </button>
                
                {/* Certificate Container for Capture */}
                <div id="certificate-download" className="relative bg-white text-black p-10 rounded-none shadow-2xl mx-auto" style={{ width: '1000px', height: '700px', padding: '40px', backgroundColor: '#ffffff', color: '#000000' }}>
                    {/* Border Design - Using Hex for html2canvas compatibility */}
                    <div className="absolute inset-4 border-4 border-double pointer-events-none" style={{ borderColor: '#5b21b6' }}></div>
                    <div className="absolute inset-6 border pointer-events-none" style={{ borderColor: '#ddd6fe' }}></div>
                    
                    <div className="h-full flex flex-col items-center justify-between py-10 relative z-10 text-center">
                        <div>
                             <div className="mb-4">
                                <Award style={{ color: '#7c3aed' }} size={64} />
                             </div>
                             <h1 className="text-5xl font-serif font-bold uppercase tracking-widest mb-2" style={{ color: '#4c1d95' }}>Certificate</h1>
                             <h2 className="text-2xl font-serif uppercase tracking-widest" style={{ color: '#7c3aed' }}>Of Completion</h2>
                        </div>
                        
                        <div className="w-full">
                            <p className="text-lg italic mb-4" style={{ color: '#6b7280' }}>This is to certify that</p>
                            <h3 className="text-5xl font-script font-bold mb-2 font-serif border-b-2 inline-block px-12 pb-2" style={{ color: '#111827', borderColor: '#d1d5db' }}>{certificate.studentName}</h3>
                        </div>

                        <div className="w-full">
                            <p className="text-lg italic mb-4" style={{ color: '#6b7280' }}>has successfully completed the internship program in</p>
                            <h3 className="text-3xl font-bold uppercase tracking-wide" style={{ color: '#5b21b6' }}>{certificate.domain}</h3>
                        </div>

                        <div className="w-full flex justify-between px-20 mt-8">
                             <div className="text-center">
                                 <p className="text-sm uppercase tracking-wider mb-1" style={{ color: '#6b7280' }}>Start Date</p>
                                 <p className="text-lg font-bold" style={{ color: '#1f2937' }}>{certificate.startDate}</p>
                             </div>
                             <div className="text-center">
                                 <p className="text-sm uppercase tracking-wider mb-1" style={{ color: '#6b7280' }}>End Date</p>
                                 <p className="text-lg font-bold" style={{ color: '#1f2937' }}>{certificate.endDate}</p>
                             </div>
                             <div className="text-center">
                                 <p className="text-sm uppercase tracking-wider mb-1" style={{ color: '#6b7280' }}>Date of Issue</p>
                                 <p className="text-lg font-bold" style={{ color: '#1f2937' }}>{certificate.issueDate}</p>
                             </div>
                        </div>

                        <div className="w-full flex justify-between items-end px-20 mt-4 border-t pt-6" style={{ borderColor: '#e5e7eb' }}>
                             <div className="text-left">
                                 <p className="text-xs mb-1" style={{ color: '#9ca3af' }}>Certificate ID: <span className="font-mono" style={{ color: '#4b5563' }}>{certificate.certificateId}</span></p>
                                 <p className="text-xs" style={{ color: '#9ca3af' }}>Authenticated & Verified</p>
                             </div>
                             
                             {/* QR Code Integration */}
                             <div className="flex flex-col items-center">
                                  <div className="bg-white p-2">
                                    <QRCodeCanvas value={`http://localhost:5173/certificate/${certificate.certificateId}`} size={80} />
                                  </div>
                                  <p className="text-[10px] mt-1 uppercase tracking-widest" style={{ color: '#9ca3af' }}>Scan to Verify</p>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-8 flex justify-center gap-6">
                    <button
                        onClick={download}
                        className="inline-flex items-center gap-3 bg-violet-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-xl hover:bg-violet-700 transition-all hover:-translate-y-1 cursor-pointer"
                    >
                        <Download size={24} />
                        Download PDF
                    </button>
                    
                    <button
                         onClick={shareToLinkedIn}
                         className="inline-flex items-center gap-3 bg-[#0077b5] text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-xl hover:bg-[#006396] transition-all hover:-translate-y-1 cursor-pointer"
                    >
                        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                        Add to LinkedIn
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CertificateView;
