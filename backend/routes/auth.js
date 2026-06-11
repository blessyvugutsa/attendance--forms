import express from 'express';
import db from '../config/db.js';

const router = express.Router();

// Login Route - Get user info by email and check active clock-in status
router.post('/login', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({ success: false, error: "Email is required" });
        }

        // Get user info from database
        const [users] = await db.execute(
            'SELECT id, name, email, role FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        const user = users[0];

        // Check for today's attendance logs to determine status
        const today = new Date().toISOString().split('T')[0];
        const [todayLogs] = await db.execute(
            'SELECT id, time_in, time_out FROM attendance_logs WHERE user_id = ? AND date = ?',
            [user.id, today]
        );

        let attendanceStatus = 'Not Clocked In';
        let clockInTime = null;

        if (todayLogs.length > 0) {
            const latestLog = todayLogs[todayLogs.length - 1]; // Get the most recent log
            clockInTime = latestLog.time_in;
            
            if (latestLog.time_out === null) {
                attendanceStatus = 'Clocked In';
            } else {
                attendanceStatus = 'Shift Completed';
            }
        }

        res.json({ 
            success: true, 
            user: { 
                name: user.name, 
                email: user.email, 
                role: user.role,
                attendanceStatus: attendanceStatus,
                clockInTime: clockInTime
            } 
        });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ success: false, error: "Login failed" });
    }
});

// Registration Route
router.post('/register', async (req, res) => {
    try {
        const { name, email, role } = req.body;
        
        // Validate required fields
        if (!name || !email || !role) {
            return res.status(400).json({ success: false, error: "All fields are required" });
        }

        // Validate role
        if (!['attachee', 'volunteer'].includes(role)) {
            return res.status(400).json({ success: false, error: "Invalid role. Must be 'attachee' or 'volunteer'" });
        }

        // Check if email already exists
        const [existing] = await db.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existing.length > 0) {
            return res.status(409).json({ success: false, error: "Email already registered" });
        }

        // For simplicity, use a default password hash (in production, you'd ask for password and hash it properly)
        const defaultPasswordHash = '$2b$10$rOzJvZJvZJvZJvZJvZJvZuXyXyXyXyXyXyXyXyXyXyXyXyXyXyXyXyX';

        // Insert new user
        await db.execute(
            'INSERT INTO users (name, email, role, password_hash) VALUES (?, ?, ?, ?)',
            [name, email, role, defaultPasswordHash]
        );

        res.json({ success: true, message: "Registration successful" });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ success: false, error: "Registration failed" });
    }
});

export default router;
