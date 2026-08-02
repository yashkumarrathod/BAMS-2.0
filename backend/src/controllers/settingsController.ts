import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Settings from '../models/Settings';
import ActivityLog from '../models/ActivityLog';
import User, { UserRole } from '../models/User';
import Subject from '../models/Subject';
import Topic from '../models/Topic';
import Subtopic from '../models/Subtopic';
import Resource from '../models/Resource';

const BACKUP_DIR = path.join(__dirname, '..', '..', 'backups');

// Helper to log administrative actions
const logAction = async (req: Request, action: string, details: string) => {
  try {
    const adminUser = (req as any).user;
    if (adminUser) {
      await ActivityLog.create({
        admin: adminUser._id,
        adminName: adminUser.name,
        action,
        details,
        ipAddress: req.ip || req.socket.remoteAddress,
      });
    }
  } catch (error) {
    console.error('Failed to write activity log:', error);
  }
};

// @desc    Get website/system settings (singleton)
// @route   GET /api/settings
// @access  Private/Admin
export const getSettings = async (req: Request, res: Response) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        websiteName: 'Ayuverse 360°',
        sessionTimeout: 30,
        passwordExpiry: 90,
      });
    }
    res.json(settings);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update website/system settings
// @route   PUT /api/settings
// @access  Private/Admin
export const updateSettings = async (req: Request, res: Response) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    const { websiteName, websiteLogo, contactEmail, contactPhone, footerText, sessionTimeout, passwordExpiry } = req.body;

    if (websiteName) settings.websiteName = websiteName;
    if (websiteLogo !== undefined) settings.websiteLogo = websiteLogo;
    if (contactEmail !== undefined) settings.contactEmail = contactEmail;
    if (contactPhone !== undefined) settings.contactPhone = contactPhone;
    if (footerText !== undefined) settings.footerText = footerText;
    if (sessionTimeout !== undefined) settings.sessionTimeout = Number(sessionTimeout);
    if (passwordExpiry !== undefined) settings.passwordExpiry = Number(passwordExpiry);

    const updated = await settings.save();
    
    await logAction(req, 'UPDATE_SETTINGS', `Updated site settings: ${websiteName || settings.websiteName}`);
    
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update admin profile
// @route   PUT /api/settings/profile
// @access  Private/Admin
export const updateAdminProfile = async (req: Request, res: Response) => {
  try {
    const adminUser = await User.findById((req as any).user.id);
    if (!adminUser) {
      return res.status(404).json({ message: 'Admin account not found' });
    }

    const { name, email, password, profileImage, phoneNumber } = req.body;

    if (email && email !== adminUser.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email address is already in use' });
      }
      adminUser.email = email;
    }

    if (name) adminUser.name = name;
    if (profileImage !== undefined) adminUser.profileImage = profileImage;
    if (phoneNumber !== undefined) adminUser.phoneNumber = phoneNumber;

    if (password) {
      const salt = await bcrypt.genSalt(10);
      adminUser.passwordHash = await bcrypt.hash(password, salt);
    }

    const updatedUser = await adminUser.save();

    await logAction(req, 'UPDATE_PROFILE', 'Updated admin profile information');

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phoneNumber: updatedUser.phoneNumber,
      profileImage: updatedUser.profileImage,
      role: updatedUser.role,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get administrative activity logs
// @route   GET /api/settings/logs
// @access  Private/Admin
export const getActivityLogs = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [totalLogs, logs] = await Promise.all([
      ActivityLog.countDocuments(),
      ActivityLog.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
    ]);

    res.json({
      logs,
      page,
      pages: Math.ceil(totalLogs / limit),
      total: totalLogs,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get database connection and system health status
// @route   GET /api/settings/health
// @access  Private/Admin
export const getSystemHealth = async (req: Request, res: Response) => {
  try {
    const startTime = Date.now();
    await mongoose.connection.db?.admin().ping();
    const latency = Date.now() - startTime;

    const [usersCount, studentsCount, subjectsCount, resourcesCount] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: UserRole.STUDENT }),
      Subject.countDocuments(),
      Resource.countDocuments(),
    ]);

    // Check backups folder
    let latestBackupTime = null;
    try {
      await fs.promises.access(BACKUP_DIR);
      const files = (await fs.promises.readdir(BACKUP_DIR)).filter(f => f.startsWith('backup-') && f.endsWith('.json'));
      if (files.length > 0) {
        const stats = await Promise.all(
          files.map(async (file) => {
            const filePath = path.join(BACKUP_DIR, file);
            const stat = await fs.promises.stat(filePath);
            return stat.mtime.getTime();
          })
        );
        latestBackupTime = new Date(Math.max(...stats));
      }
    } catch (err) {
      // Directory doesn't exist or is not readable
    }

    res.json({
      dbStatus: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      dbLatencyMs: latency,
      dbName: mongoose.connection.name,
      stats: {
        totalUsers: usersCount,
        students: studentsCount,
        subjects: subjectsCount,
        resources: resourcesCount,
      },
      latestBackup: latestBackupTime,
      nodeVersion: process.version,
      platform: process.platform,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Backup all collections to JSON
// @route   POST /api/settings/backup
// @access  Private/Admin
export const backupDatabase = async (req: Request, res: Response) => {
  try {
    try {
      await fs.promises.access(BACKUP_DIR);
    } catch {
      await fs.promises.mkdir(BACKUP_DIR, { recursive: true });
    }

    const [users, subjects, topics, subtopics, resources, settings, logs] = await Promise.all([
      User.find(),
      Subject.find(),
      Topic.find(),
      Subtopic.find(),
      Resource.find(),
      Settings.find(),
      ActivityLog.find(),
    ]);

    const backupData = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      data: {
        users,
        subjects,
        topics,
        subtopics,
        resources,
        settings,
        logs,
      },
    };

    const fileName = `backup-${Date.now()}.json`;
    const filePath = path.join(BACKUP_DIR, fileName);
    
    await fs.promises.writeFile(filePath, JSON.stringify(backupData, null, 2), 'utf8');

    await logAction(req, 'BACKUP_DB', `Created system database backup: ${fileName}`);

    res.status(201).json({
      message: 'Database backup created successfully',
      fileName,
      time: backupData.timestamp,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Restore database from latest JSON backup
// @route   POST /api/settings/restore
// @access  Private/Admin
export const restoreDatabase = async (req: Request, res: Response) => {
  try {
    try {
      await fs.promises.access(BACKUP_DIR);
    } catch {
      return res.status(404).json({ message: 'No backups exist' });
    }

    const files = (await fs.promises.readdir(BACKUP_DIR)).filter(f => f.startsWith('backup-') && f.endsWith('.json'));
    if (files.length === 0) {
      return res.status(404).json({ message: 'No backup files found to restore' });
    }

    // Sort to get latest backup file
    const fileStats = await Promise.all(
      files.map(async (file) => {
        const filePath = path.join(BACKUP_DIR, file);
        const stat = await fs.promises.stat(filePath);
        return { file, mtime: stat.mtime.getTime() };
      })
    );
    const sorted = fileStats.sort((a, b) => b.mtime - a.mtime);

    const latest = sorted[0];
    if (!latest) {
      return res.status(404).json({ message: 'Backup file resolution failed' });
    }

    const backupPath = path.join(BACKUP_DIR, latest.file);
    const rawData = await fs.promises.readFile(backupPath, 'utf8');
    const backup = JSON.parse(rawData);

    if (!backup.data) {
      return res.status(400).json({ message: 'Invalid backup file structure' });
    }

    // Clear all existing data in parallel
    await Promise.all([
      User.deleteMany(),
      Subject.deleteMany(),
      Topic.deleteMany(),
      Subtopic.deleteMany(),
      Resource.deleteMany(),
      Settings.deleteMany(),
      ActivityLog.deleteMany(),
    ]);

    // Restore collections in parallel
    const { users, subjects, topics, subtopics, resources, settings, logs } = backup.data;
    const restorePromises: Promise<any>[] = [];

    if (users && users.length > 0) restorePromises.push(User.insertMany(users));
    if (subjects && subjects.length > 0) restorePromises.push(Subject.insertMany(subjects));
    if (topics && topics.length > 0) restorePromises.push(Topic.insertMany(topics));
    if (subtopics && subtopics.length > 0) restorePromises.push(Subtopic.insertMany(subtopics));
    if (resources && resources.length > 0) restorePromises.push(Resource.insertMany(resources));
    if (settings && settings.length > 0) restorePromises.push(Settings.insertMany(settings));
    if (logs && logs.length > 0) restorePromises.push(ActivityLog.insertMany(logs));

    await Promise.all(restorePromises);

    // Write log entry (admin info might be restored, we fetch the current admin session)
    const adminUser = (req as any).user;
    if (adminUser) {
      await ActivityLog.create({
        admin: adminUser._id,
        adminName: adminUser.name,
        action: 'RESTORE_DB',
        details: `Restored database using backup file: ${latest.file}`,
        ipAddress: req.ip || req.socket.remoteAddress,
      });
    }

    res.json({
      message: `Database successfully restored from: ${latest.file}`,
      restoredCount: {
        users: users?.length || 0,
        subjects: subjects?.length || 0,
        resources: resources?.length || 0,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
