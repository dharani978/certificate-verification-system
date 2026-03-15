const xlsx = require('xlsx');
const path = require('path');

const data = [];
// Ensure "John Doe" is included so the demo login works.
data.push({
    "Certificate ID": "CERT001",
    "Student Name": "John Doe",
    "Domain": "Full Stack Development",
    "Start Date": "2025-01-01",
    "End Date": "2025-03-01",
    "Issue Date": "2025-03-05"
});

for (let i = 2; i <= 100; i++) {
    data.push({
        "Certificate ID": `CERT${String(i).padStart(3, '0')}`,
        "Student Name": `Student ${i}`,
        "Domain": ["Web Development", "Data Science", "Machine Learning", "Mobile App Development", "Cloud Computing"][Math.floor(Math.random() * 5)],
        "Start Date": "2024-01-01",
        "End Date": "2024-06-01",
        "Issue Date": "2024-06-15"
    });
}

const wb = xlsx.utils.book_new();
const ws = xlsx.utils.json_to_sheet(data);
// Set reasonable column widths
ws['!cols'] = [
    { wch: 15 },
    { wch: 25 },
    { wch: 25 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 }
];
xlsx.utils.book_append_sheet(wb, ws, "Sheet1");

const excelPath = path.join(__dirname, "../Certificate_Data_100_Students.xlsx");
xlsx.writeFile(wb, excelPath);
console.log(`Successfully generated excel file at ${excelPath}`);
