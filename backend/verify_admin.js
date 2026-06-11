import db from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();

async function verifyAdminAccount() {
    try {
        const email = 'blessymikoyani@gmail.com';

        // Check if user exists
        const [users] = await db.execute(
            'SELECT id, name, email, role FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            console.log('❌ User not found. Creating admin account...');
            
            const name = 'Blessy Mikoyani';
            const role = 'admin'; // Schema allows: 'attachee', 'admin', 'volunteer'
            const password_hash = '$2b$10$rOzJvZJvZJvZJvZJvZJvZuXyXyXyXyXyXyXyXyXyXyXyXyXyXyXyX';

            await db.execute(
                'INSERT INTO users (name, email, role, password_hash) VALUES (?, ?, ?, ?)',
                [name, email, role, password_hash]
            );

            console.log('✅ Admin account created successfully!');
        } else {
            console.log('✅ Admin account already exists:');
            console.log(`Name: ${users[0].name}`);
            console.log(`Email: ${users[0].email}`);
            console.log(`Role: ${users[0].role}`);
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

verifyAdminAccount();
