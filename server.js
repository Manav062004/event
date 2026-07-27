const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// --- 1. MIDDLEWARE ---
app.use(cors()); // Allows your HTML to talk to this server
app.use(bodyParser.json()); // Parses the data coming from your form

// --- 2. DATABASE CONNECTION ---
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root', // 👈 Put your MySQL Workbench password here
    database: 'aurum_db'           // 👈 Ensure this matches your DB name
});

db.connect((err) => {
    if (err) {
        console.error('❌ Connection Error:', err.message);
        return;
    }
    console.log('✅ Connected to Aurum SQL Database');
});

// --- 3. THE CONTACT ROUTE ---
app.post('/contact', (req, res) => {
    const { name, email, type, message } = req.body;

    // This query matches the table we created in Workbench
    const sqlQuery = "INSERT INTO inquiries (name, email, event_type, message) VALUES (?, ?, ?, ?)";
    
    db.query(sqlQuery, [name, email, type, message], (err, result) => {
        if (err) {
            console.error("❌ SQL Error:", err);
            return res.status(500).json({ error: "Failed to save to database." });
        }

        console.log(`✨ Inquiry from ${name} saved successfully!`);
        
        // Send a "Success" signal back to your script.js
        res.status(200).json({ 
            status: "Success", 
            message: "Data saved to MySQL" 
        });
    });
});

// --- 4. START THE SERVER ---
app.listen(PORT, () => {
    console.log(`
    -------------------------------------------
    AURUM BACKEND IS LIVE
    Listening at: http://localhost:${PORT}
    -------------------------------------------
    `);
});