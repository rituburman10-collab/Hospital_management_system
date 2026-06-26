const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const FILE_PATH = path.join(__dirname, 'patient_registry.txt');

// Middleware for parsing data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static UI files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'hospital_management.html'));
});

app.get('/style.css', (req, res) => {
    res.sendFile(path.join(__dirname, 'style.css'));
});

// ROUTE 1: Register Patient (Save to Text File)
app.post('/register', (req, res) => {
    const { name, admissionDate, illness } = req.body;

    if (!name || !admissionDate || !illness) {
        return res.status(400).json({ success: false, message: 'Sabhi fields bharna zaroori hai!' });
    }

    // Pipeline format me unique row banana
    const patientRecord = `${name} | ${admissionDate} | ${illness}\n`;

    fs.appendFile(FILE_PATH, patientRecord, (err) => {
        if (err) {
            console.error('File write error:', err);
            return res.status(500).json({ success: false, message: 'Server Error: Data save nahi ho paya.' });
        }
        res.json({ success: true, message: 'Patient ka registration successfully ho gaya!' });
    });
});

// ROUTE 2: Get All Patients (Read from Text File)
app.get('/patients', (req, res) => {
    fs.readFile(FILE_PATH, 'utf8', (err, data) => {
        if (err) {
            if (err.code === 'ENOENT') {
                return res.json({ count: 0, patients: [] });
            }
            return res.status(500).json({ success: false, message: 'Data read karne me error aayi.' });
        }

        const lines = data.trim().split('\n').filter(line => line.length > 0);
        const patients = lines.map(line => {
            const [name, admissionDate, illness] = line.split(' | ');
            return { name, admissionDate, illness };
        });

        res.json({ count: patients.length, patients });
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Professional Server chal raha hai: http://localhost:${PORT}`);
});