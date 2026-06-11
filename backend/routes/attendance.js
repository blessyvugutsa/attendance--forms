import express from 'express';
// 🔑 OPTION A: If your file is in a folder named 'config'
import db from '../config/db.js'; 

// 🔑 OPTION B: If Option A fails, uncomment the line below instead:
// import db from '../database/db.js';

const router = express.Router();

// 1. Existing Clock-In Route
router.post('/clock-in', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({ success: false, error: "email is required" });
        }

        // Get user_id from email
        const [users] = await db.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        const user_id = users[0].id;
        const today = new Date().toISOString().split('T')[0];
        const currentTime = new Date().toTimeString().split(' ')[0];

        // Check if already clocked in today
        const [existing] = await db.execute(
            'SELECT id FROM attendance_logs WHERE user_id = ? AND date = ?',
            [user_id, today]
        );

        if (existing.length > 0) {
            return res.status(400).json({ success: false, error: "Already clocked in today" });
        }

        // Insert clock-in record
        await db.execute(
            'INSERT INTO attendance_logs (user_id, date, time_in, status) VALUES (?, ?, ?, ?)',
            [user_id, today, currentTime, 'present']
        );

        res.json({ success: true, message: "Clocked in successfully" });
    } catch (error) {
        console.error("Clock-In Error:", error);
        res.status(500).json({ success: false, error: "Clock-in failed" });
    }
});

// 2. Existing Clock-Out Route
router.post('/clock-out', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({ success: false, error: "email is required" });
        }

        // Get user_id from email
        const [users] = await db.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        const user_id = users[0].id;
        const today = new Date().toISOString().split('T')[0];
        const currentTime = new Date().toTimeString().split(' ')[0];

        // Update clock-out time only for active sessions (where time_out IS NULL)
        const [result] = await db.execute(
            'UPDATE attendance_logs SET time_out = ? WHERE user_id = ? AND date = ? AND time_out IS NULL',
            [currentTime, user_id, today]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({ success: false, error: "No active clock-in session found for today" });
        }

        res.json({ success: true, message: "Clocked out successfully" });
    } catch (error) {
        console.error("Clock-Out Error:", error);
        res.status(500).json({ success: false, error: "Clock-out failed" });
    }
});

// 3. Admin Dashboard Route
router.get('/admin/daily-attendance', async (req, res) => {
    try {
        const query = `
            SELECT 
                a.id, 
                u.name, 
                u.email,
                u.role, 
                DATE_FORMAT(a.date, '%Y-%m-%d') as date, 
                a.time_in as timeIn, 
                a.time_out as timeOut, 
                a.status
            FROM attendance_logs a
            JOIN users u ON a.user_id = u.id
            WHERE DATE(a.date) = CURDATE()
            ORDER BY a.time_in DESC
        `;
        
        const [records] = await db.execute(query);
        res.json(records);
    } catch (error) {
        console.error("Backend Admin Error:", error);
        res.status(500).json({ success: false, error: "Database query failed" });
    }
});

// 4. User History Route
router.get('/history/:email', async (req, res) => {
    try {
        const { email } = req.params;
        
        if (!email) {
            return res.status(400).json({ success: false, error: "Email is required" });
        }

        // Get user_id from email
        const [users] = await db.execute(
            'SELECT id, name FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        const user = users[0];
        const user_id = user.id;

        // Get all historical attendance records for this user
        const query = `
            SELECT 
                DATE_FORMAT(a.date, '%Y-%m-%d') as date,
                a.time_in as timeIn,
                a.time_out as timeOut,
                a.status
            FROM attendance_logs a
            WHERE a.user_id = ?
            ORDER BY a.date DESC, a.time_in DESC
        `;
        
        const [records] = await db.execute(query, [user_id]);

        // Calculate total hours for each record
        const recordsWithHours = records.map(record => {
            let totalHours = 'N/A';
            if (record.timeIn && record.timeOut) {
                const timeIn = new Date(`2000-01-01 ${record.timeIn}`);
                const timeOut = new Date(`2000-01-01 ${record.timeOut}`);
                const diffMs = timeOut - timeIn;
                const diffHours = (diffMs / (1000 * 60 * 60)).toFixed(2);
                totalHours = `${diffHours}h`;
            }
            return {
                ...record,
                totalHours
            };
        });

        res.json({ 
            success: true, 
            userName: user.name,
            history: recordsWithHours 
        });
    } catch (error) {
        console.error("History Error:", error);
        res.status(500).json({ success: false, error: "Failed to fetch history" });
    }
});

export default router;