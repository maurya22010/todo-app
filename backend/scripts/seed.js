import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Todo } from '../models/Todo.js';
import mongoose from 'mongoose';

const seed = async () => {
  try {
    await connectDB();

    const adminEmail = 'admin@taskflow.com';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: 'Admin User',
        email: adminEmail,
        password: 'AdminPassword123!',
        role: 'admin',
        bio: 'System Administrator for TaskFlow Workspace',
        phone: '+1 (555) 010-9900',
        isActive: true,
        isEmailVerified: true,
      });
      console.log('Created admin account:', adminEmail);
    } else if (!admin.isEmailVerified) {
      admin.isEmailVerified = true;
      await admin.save();
      console.log('Updated admin account as verified:', adminEmail);
    } else {
      console.log('Admin account already exists:', adminEmail);
    }

    const demoEmail = 'alex@taskflow.com';
    let demoUser = await User.findOne({ email: demoEmail });
    if (!demoUser) {
      demoUser = await User.create({
        name: 'Alex Morgan',
        email: demoEmail,
        password: 'UserPassword123!',
        role: 'user',
        bio: 'Product designer focused on shipping clean interfaces.',
        phone: '+1 (555) 014-2211',
        isActive: true,
        isEmailVerified: true,
      });
      console.log('Created demo user:', demoEmail);
    } else if (!demoUser.isEmailVerified) {
      demoUser.isEmailVerified = true;
      await demoUser.save();
      console.log('Updated demo user as verified:', demoEmail);
    }

    const existingTodos = await Todo.countDocuments({ userId: demoUser._id });
    if (existingTodos === 0) {
      const now = new Date();
      const daysFromNow = (d) => {
        const dt = new Date(now);
        dt.setDate(dt.getDate() + d);
        return dt;
      };
      await Todo.insertMany([
        {
          title: 'Finalize Q4 product roadmap',
          description: 'Review milestones with engineering and align on release dates.',
          priority: 'high',
          status: 'in-progress',
          dueDate: daysFromNow(2),
          userId: demoUser._id,
        },
        {
          title: 'Design onboarding modal states',
          description: 'Add empty, loading, and validation error states in Figma.',
          priority: 'medium',
          status: 'completed',
          dueDate: daysFromNow(-1),
          userId: demoUser._id,
        },
        {
          title: 'Audit API rate limits',
          description: 'Verify auth endpoints enforce proper request throttling.',
          priority: 'high',
          status: 'pending',
          dueDate: daysFromNow(4),
          userId: demoUser._id,
        },
        {
          title: 'Write release notes draft',
          description: 'Summarize dark mode, Google sign-in, and admin analytics updates.',
          priority: 'low',
          status: 'pending',
          dueDate: daysFromNow(7),
          userId: demoUser._id,
        },
      ]);
      console.log('Seeded sample todos for demo user');
    }

    console.log('Seed completed successfully.');
  } catch (err) {
    console.error('Seed error:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
