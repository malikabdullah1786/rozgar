const express = require('express');
const cors = require('cors');
const { sql, poolPromise } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// ─── Task 1: Secure Login Procedure ──────────────────────────────────────────
app.post('/api/login', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) return res.status(500).json({ error: 'Database not connected' });

        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ error: 'Email and password are required.' });

        const result = await pool.request()
            .input('Email', sql.VarChar, email)
            .input('Password', sql.VarChar, password)
            .execute('sp_LoginUser'); // ✅ Using your stored procedure

        if (result.recordset.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // Return the matched user
        res.status(200).json({ success: true, user: result.recordset[0] });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── Task 2: Create Experience (Add) ────────────────────────────────────────
app.post('/api/addExp', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) return res.status(500).json({ error: 'Database not connected' });

        const { UserID, JobTitle, CompanyName, YearsWorked, IsCurrentJob } = req.body;

        await pool.request()
            .input('UserID', sql.Int, UserID || 1) // Default to UserID 1 (Ali Raza)
            .input('JobTitle', sql.VarChar, JobTitle)
            .input('CompanyName', sql.VarChar, CompanyName)
            .input('YearsWorked', sql.Int, YearsWorked || 0)
            .input('IsCurrentJob', sql.Bit, IsCurrentJob ? 1 : 0) // ✅ Added bit flag
            .execute('sp_AddExperience'); // ✅ Using your stored procedure

        res.status(200).json({ success: true, message: 'Experience Saved!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── Task 2: Read Experience (Get) ──────────────────────────────────────────
app.get('/api/getExp', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) return res.status(500).json({ error: 'Database not connected' });

        // For this lab, we fetch for UserID 1 (Ali Raza)
        const result = await pool.request()
            .input('UserID', sql.Int, 1)
            .execute('sp_GetExperience'); // ✅ Using your stored procedure

        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(5000, () => console.log('🚀 Server running on http://localhost:5000'));