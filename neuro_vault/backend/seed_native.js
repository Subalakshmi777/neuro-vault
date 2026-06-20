const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

async function run() {
    const client = new MongoClient(process.env.MONGO_URI);
    try {
        await client.connect();
        console.log('Connected to MongoDB Native');
        const db = client.db();
        const users = db.collection('users');

        const admin = await users.findOne({ role: 'Admin' });
        if (admin) {
            console.log('Admin already exists:', admin.email);
        } else {
            console.log('Creating Admin...');
            const hashedPassword = await bcrypt.hash('Admin123!', 10);
            await users.insertOne({
                name: 'System Admin',
                email: 'admin@neurovault.com',
                password: hashedPassword,
                role: 'Admin',
                verified: true,
                createdAt: new Date(),
                updatedAt: new Date()
            });
            console.log('Admin created successfully');
        }
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await client.close();
    }
}

run();
