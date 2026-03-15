const express = require("express");
const cors = require("cors");
const xlsx = require("xlsx");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");
        migrateExcelToMongo(); // Initial migration check
    })
    .catch(err => console.error("MongoDB Connection Error:", err));

// Schemas
const CertificateSchema = new mongoose.Schema({
    certificateId: { type: String, unique: true, required: true },
    studentName: { type: String, required: true },
    domain: { type: String, required: true },
    startDate: String,
    endDate: String,
    issueDate: String,
    createdAt: { type: Date, default: Date.now }
});

const UserSchema = new mongoose.Schema({
    username: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'student'], default: 'student' }
});

const Certificate = mongoose.model("Certificate", CertificateSchema);
const User = mongoose.model("User", UserSchema);

// Initial Migration Logic (Excel -> Mongo)
const excelPath = path.join(__dirname, "../Certificate_Data_100_Students.xlsx");

const migrateExcelToMongo = async () => {
    try {
        const count = await Certificate.countDocuments();
        if (count > 0) {
            console.log(`Database already has ${count} certificates. Skipping migration.`);
            return;
        }

        if (fs.existsSync(excelPath)) {
            const workbook = xlsx.readFile(excelPath);
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const excelData = xlsx.utils.sheet_to_json(sheet);

            const mongoData = excelData.map(c => ({
                certificateId: String(c["Certificate ID"]).trim(),
                studentName: String(c["Student Name"]).trim(),
                domain: String(c["Domain"]).trim(),
                startDate: String(c["Start Date"]).trim(),
                endDate: String(c["End Date"]).trim(),
                issueDate: String(c["Issue Date"]).trim()
            }));

            await Certificate.insertMany(mongoData);
            console.log(`Successfully migrated ${mongoData.length} certificates to MongoDB.`);
            
            // Add a second certificate for John Doe to demonstrate multi-cert support
            const johnDoeCerts = await Certificate.find({ studentName: 'John Doe' });
            if (johnDoeCerts.length === 1) {
                await Certificate.create({
                    certificateId: `CERT${String(mongoData.length + 1).padStart(3, '0')}`,
                    studentName: 'John Doe',
                    domain: 'Full Stack Development',
                    startDate: '2025-01-01',
                    endDate: '2025-03-01',
                    issueDate: '2025-03-05'
                });
                console.log("Sample second certificate for John Doe added.");
            }
            const adminExists = await User.findOne({ username: 'admin' });
            if (!adminExists) {
                const hashedPassword = await bcrypt.hash('admin123', 10);
                await User.create({ username: 'admin', password: hashedPassword, role: 'admin' });
                console.log("Default admin created.");
            }
        }
    } catch (error) {
        console.error("Migration Error:", error);
    }
};

// --- API Endpoints ---

// 1. Verify Certificate (Public)
app.get("/api/certificates/:id", async (req, res) => {
  try {
    const certId = String(req.params.id).trim();
    const certificate = await Certificate.findOne({ 
        certificateId: { $regex: new RegExp(`^${certId}$`, 'i') } 
    });

    if (certificate) {
      res.json({
        success: true,
        data: {
          certificateId: certificate.certificateId,
          studentName: certificate.studentName,
          domain: certificate.domain,
          startDate: certificate.startDate,
          endDate: certificate.endDate, 
          issueDate: certificate.issueDate,
        },
      });
    } else {
      res.status(404).json({ success: false, message: "Certificate not found" });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Helper to append user to Excel
const appendUserToExcel = (user) => {
    const usersExcelPath = path.join(__dirname, "../Users_Data.xlsx");
    let workbook;
    let sheet;
    let excelData = [];

    if (fs.existsSync(usersExcelPath)) {
        workbook = xlsx.readFile(usersExcelPath);
        const sheetName = workbook.SheetNames[0];
        sheet = workbook.Sheets[sheetName];
        excelData = xlsx.utils.sheet_to_json(sheet);
    } else {
        workbook = xlsx.utils.book_new();
    }

    excelData.push({
        Username: user.username,
        Role: user.role,
        CreatedAt: new Date().toISOString()
    });

    const newSheet = xlsx.utils.json_to_sheet(excelData);
    newSheet['!cols'] = [ { wch: 25 }, { wch: 15 }, { wch: 25 } ];
    
    if (workbook.SheetNames.length > 0) {
        workbook.Sheets[workbook.SheetNames[0]] = newSheet;
    } else {
        xlsx.utils.book_append_sheet(workbook, newSheet, "Users");
    }

    xlsx.writeFile(workbook, usersExcelPath);
};

// 2. Login (Student & Admin)
app.post("/api/login", async (req, res) => {
    const { type, username, password } = req.body;

    try {
        if (type === 'admin') {
            const admin = await User.findOne({ username, role: 'admin' });
            if (admin && await bcrypt.compare(password, admin.password)) {
                const token = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1d' });
                return res.json({ success: true, token, user: { username: admin.username, role: 'admin' } });
            }
            return res.status(401).json({ success: false, message: "Invalid Admin Credentials" });
        } else if (type === 'student') {
            // Check if student exists in Users collection first (for those who signed up)
            let studentExists = await User.findOne({ 
                username: { $regex: new RegExp(`^${username}$`, 'i') },
                role: 'student'
            });

            if (studentExists) {
                 if (await bcrypt.compare(password, studentExists.password)) {
                     const token = jwt.sign({ name: studentExists.username, role: 'student' }, process.env.JWT_SECRET, { expiresIn: '1d' });
                     return res.json({ 
                          success: true, 
                          token,
                          user: { 
                              studentName: studentExists.username, 
                              role: 'student' 
                          } 
                     });
                 }
                 return res.status(401).json({ success: false, message: "Invalid password" });
            }

            // Fallback: Legacy demo check against Certificates (if not signed up)
            const certExists = await Certificate.findOne({ 
                studentName: { $regex: new RegExp(`^${username}$`, 'i') } 
            });

            if (certExists && password === 'user123') { // Simple password for demo
                const token = jwt.sign({ name: certExists.studentName, role: 'student' }, process.env.JWT_SECRET, { expiresIn: '1d' });
                return res.json({ 
                     success: true, 
                     token,
                     user: { 
                         studentName: certExists.studentName, 
                         role: 'student' 
                     } 
                });
            }
            return res.status(401).json({ success: false, message: "Student not found or invalid password" });
        }
        res.status(400).json({ success: false, message: "Invalid login type" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Login Error" });
    }
});

// 2b. Signup (Student & Admin)
app.post("/api/signup", async (req, res) => {
     const { type, username, password } = req.body;
     
     if (!username || !password || !type) {
         return res.status(400).json({ success: false, message: "All fields are required" });
     }

     if (type !== 'admin' && type !== 'student') {
         return res.status(400).json({ success: false, message: "Invalid user type" });
     }

     try {
         // Check if already exists
         const existingUser = await User.findOne({ 
             username: { $regex: new RegExp(`^${username}$`, 'i') }
         });

         if (existingUser) {
             return res.status(409).json({ success: false, message: "Username already exists" });
         }

         const hashedPassword = await bcrypt.hash(password, 10);
         const newUser = await User.create({
             username: username,
             password: hashedPassword,
             role: type
         });
         
         appendUserToExcel(newUser);

         res.status(201).json({ success: true, message: "User registered successfully" });
     } catch (err) {
         console.error("Signup error:", err);
         res.status(500).json({ success: false, message: "Error registering user" });
     }
});

// 3. Get Student Certificates
app.get("/api/student/:name", async (req, res) => {
    try {
        const name = req.params.name;
        const studentCerts = await Certificate.find({ 
            studentName: { $regex: new RegExp(`^${name}$`, 'i') } 
        });
        res.json({ success: true, data: studentCerts });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching certificates" });
    }
});

// 4. Admin Stats
app.get("/api/admin/stats", async (req, res) => {
    try {
        const totalCertificates = await Certificate.countDocuments();
        const activeStudents = (await Certificate.distinct("studentName")).length;
        const recentCertificates = await Certificate.find().sort({ createdAt: -1 }).limit(10);
        
        res.json({
            success: true,
            stats: { totalCertificates, activeStudents },
            recentCertificates
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching stats" });
    }
});

// 5. Add Certificate
app.post("/api/certificates", async (req, res) => {
    try {
        const newCertData = req.body;
        const count = await Certificate.countDocuments();
        const certId = `CERT${String(count + 1).padStart(3, '0')}`;

        const cert = new Certificate({
            certificateId: certId,
            studentName: newCertData.studentName,
            domain: newCertData.domain,
            startDate: newCertData.startDate,
            endDate: newCertData.endDate,
            issueDate: newCertData.issueDate
        });

        await cert.save();
        sendCertificateEmail(cert.studentName, cert.domain, certId);
        res.json({ success: true, message: "Certificate added", certificate: cert });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error adding certificate" });
    }
});

// 6. Bulk Upload
app.post("/api/certificates/bulk", async (req, res) => {
    try {
        const newCerts = req.body;
        if (!Array.isArray(newCerts)) return res.status(400).json({ success: false, message: "Input must be an array" });

        let nextId = (await Certificate.countDocuments()) + 1;
        const addedCerts = [];

        for (const cert of newCerts) {
            const certId = `CERT${String(nextId++).padStart(3, '0')}`;
            const certEntry = {
                certificateId: certId,
                studentName: cert.studentName,
                domain: cert.domain,
                startDate: cert.startDate,
                endDate: cert.endDate,
                issueDate: cert.issueDate
            };
            addedCerts.push(certEntry);
            sendCertificateEmail(cert.studentName, cert.domain, certId);
        }

        await Certificate.insertMany(addedCerts);
        res.json({ success: true, message: `Successfully added ${addedCerts.length} certificates`, count: addedCerts.length });
    } catch (err) {
        res.status(500).json({ success: false, message: "Bulk upload error" });
    }
});

// --- Email Configuration ---
const nodemailer = require("nodemailer");
const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal.pass'
    }
});

const sendCertificateEmail = async (studentName, domain, certId) => {
    try {
        await transporter.sendMail({
            from: '"Cert System" <noreply@certsystem.com>',
            to: "student@example.com",
            subject: "Your Certificate is Ready! 🎓",
            html: `<h2>Congratulations ${studentName}!</h2><p>You have successfully completed the <strong>${domain}</strong> internship.</p><p>Your certificate ID is: <strong>${certId}</strong></p><p><a href="http://localhost:5173/certificate/${certId}">Click here to view and download your certificate</a></p>`
        });
    } catch (error) {
        console.log(`[MOCK EMAIL] To: ${studentName}, Link: http://localhost:5173/certificate/${certId}`);
    }
};

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
