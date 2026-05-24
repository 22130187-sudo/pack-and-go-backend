const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection(process.env.DATABASE_URL);

db.connect((err) => {
    if (err) console.error('Database connection failed:', err);
    else console.log('Connected to MySQL Database!');
});

// READ items with filtering query variables
app.get('/api/items', (req, res) => {
    const { trip_type, gender } = req.query;
    const query = "SELECT * FROM items WHERE trip_type = ? AND gender = ? ORDER BY name ASC";
    db.query(query, [trip_type, gender], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// CREATE a custom input entry 
app.post('/api/items', (req, res) => {
    const { name, trip_type, gender } = req.body;
    const query = "INSERT INTO items (name, trip_type, gender, is_checked) VALUES (?, ?, ?, false)";
    db.query(query, [name, trip_type, gender], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ id: result.insertId, name, is_checked: false });
    });
});

// UPDATE checkbox statuses
app.put('/api/items/:id', (req, res) => {
    const { is_checked } = req.body;
    const query = "UPDATE items SET is_checked = ? WHERE id = ?";
    db.query(query, [is_checked, req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Updated successfully" });
    });
});

// BULK UPDATE: Uncheck entire lists
app.put('/api/items/reset', (req, res) => {
    const { trip_type, gender } = req.query;
    const query = "UPDATE items SET is_checked = false WHERE trip_type = ? AND gender = ?";
    db.query(query, [trip_type, gender], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "List reset successfully" });
    });
});

// DELETE single data row entries
app.delete('/api/items/:id', (req, res) => {
    const query = "DELETE FROM items WHERE id = ?";
    db.query(query, [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Deleted successfully" });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server executing on port ${PORT}`));