import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './src/models/User';

dotenv.config();

const testLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log('Connected to DB');

    const email = 'admin@bamsstudyhub.com';
    const password = 'admin123';

    const user = await User.findOne({ email });
    console.log('User found:', user ? 'Yes' : 'No');

    if (user) {
      console.log('User Role:', user.role);
      const isMatch = await bcrypt.compare(password, user.passwordHash);
      console.log('Password match:', isMatch ? 'Yes' : 'No');
    }

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

testLogin();
