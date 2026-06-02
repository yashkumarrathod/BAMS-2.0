import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User, { UserRole } from './models/User';
import Subject from './models/Subject';
import Topic from './models/Topic';
import Subtopic from './models/Subtopic';
import Resource from './models/Resource';
import connectDB from './config/db';

dotenv.config();

const importData = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Subject.deleteMany();
    await Topic.deleteMany();
    await Subtopic.deleteMany();
    await Resource.deleteMany();

    // Create Admin User
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('admin123', salt);

    await User.create({
      name: 'Admin User',
      email: 'admin@bamsstudyhub.com',
      passwordHash,
      role: UserRole.ADMIN,
    });

    console.log('Admin user seeded (admin@bamsstudyhub.com / admin123)');

    // Subjects
    const subjects = await Subject.insertMany([
      { name: 'Physiology', year: '1st Year', order: 1, icon: 'activity' },
      { name: 'Anatomy', year: '1st Year', order: 2, icon: 'user' },
      { name: 'Dravyaguna', year: '2nd Year', order: 1, icon: 'leaf' },
    ]);

    // Topics
    const topics = await Topic.insertMany([
      { subject: subjects[0]._id, name: 'Cell Physiology', order: 1 },
      { subject: subjects[0]._id, name: 'Blood', order: 2 },
      { subject: subjects[1]._id, name: 'Upper Limb', order: 1 },
    ]);

    // Subtopics
    const subtopics = await Subtopic.insertMany([
      { topic: topics[0]._id, name: 'Cell Membrane', order: 1 },
      { topic: topics[0]._id, name: 'Transport Mechanisms', order: 2 },
    ]);

    // Resources
    await Resource.insertMany([
      {
        subtopic: subtopics[0]._id,
        title: 'Cell Membrane Structure',
        type: 'video',
        content: 'https://iframe.mediadelivery.net/embed/your-bunny-id',
        order: 1,
      },
      {
        subtopic: subtopics[0]._id,
        title: 'Cell Membrane Notes',
        type: 'note',
        content: '<p>The cell membrane is a biological membrane that separates and protects the interior of all cells from the outside environment.</p>',
        order: 2,
      },
    ]);

    console.log('Dummy Data Imported!');
    process.exit();
  } catch (error: any) {
    console.error(`Error with data import: ${error.message}`);
    process.exit(1);
  }
};

importData();
