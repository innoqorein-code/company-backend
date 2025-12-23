import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import dotenv from 'dotenv';

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://innoqorein_db_user:L6xflJx45Fg8uiGc@cluster0.q1bfndc.mongodb.net/innoqore?retryWrites=true&w=majority&appName=Cluster0');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: 'xshankarmishra@gmail.com' });
    if (existingAdmin) {
      console.log('Admin already exists. Updating password...');
      existingAdmin.password = 'Shankar1162@';
      existingAdmin.name = 'Admin User';
      await existingAdmin.save();
      console.log('✅ Admin password updated successfully!');
      process.exit(0);
    }

    // Create admin
    const admin = new Admin({
      email: 'xshankarmishra@gmail.com',
      password: 'Shankar1162@',
      role: 'admin',
      name: 'Admin User'
    });

    await admin.save();
    console.log('✅ Admin created successfully!');
    console.log('Email: xshankarmishra@gmail.com');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();

