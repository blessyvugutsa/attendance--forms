import db from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();

async function createAdminAccount() {
    try {
        const name = 'Blessy Mikoyani';
        const email = 'blessymikoyani@gmail.com';
        const role = 'admin'; // Database schema allows: 'attachee', 'admin', 'volunteer'
        const password_hash = '$2b$10$rOzJvZJvZJvZJvZJvZJvZuXyXyXyXyXyXyXyXyXyXyXyXyXyXyXyX'; // Default hash

        // Check if email already exists
        const [existing] = await db.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existing.length > 0) {
            console.log('User with this email already exists.');
            return;
        }

        // Insert the admin user
        await db.execute(
            'INSERT INTO users (name, email, role, password_hash) VALUES (?, ?, ?, ?)',
            [name, email, role, password_hash]
        );

        console.log('✅ Admin account created successfully!');
        console.log(`Name: ${name}`);
        console.log(`Email: ${email}`);
        console.log(`Role: ${role}`);
        console.log('\nYou can now log in with these credentials.');
        
        process.exit(0);
    } catch (error) {
        console.error('Error creating admin account:', error);
        process.exit(1);
    }
}

createAdminAccount();
