import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import SupportRequest from '../models/SupportRequest';

// @desc    Update student profile details
// @route   PUT /api/student-profile/profile
// @access  Private/Student
export const updateStudentProfile = async (req: Request, res: Response) => {
  try {
    const student = await User.findById((req as any).user._id);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const { name, enrolledYear } = req.body;
    if (name) student.name = name;
    if (enrolledYear) student.enrolledYear = enrolledYear;

    // Handle file upload if present
    if (req.file) {
      // Save local path /uploads/filename
      student.profileImage = `/uploads/${req.file.filename}`;
    }

    const updatedStudent = await student.save();
    res.json({
      _id: updatedStudent._id,
      name: updatedStudent.name,
      email: updatedStudent.email,
      role: updatedStudent.role,
      enrolledYear: updatedStudent.enrolledYear,
      phoneNumber: updatedStudent.phoneNumber,
      profileImage: updatedStudent.profileImage,
      status: updatedStudent.status,
      themePreference: updatedStudent.themePreference,
      notificationsEnabled: updatedStudent.notificationsEnabled,
      subscriptionPlan: updatedStudent.subscriptionPlan,
      subscriptionExpiry: updatedStudent.subscriptionExpiry,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update student settings (theme preference, notifications, change password)
// @route   PUT /api/student-profile/settings
// @access  Private/Student
export const updateStudentSettings = async (req: Request, res: Response) => {
  try {
    const student = await User.findById((req as any).user._id);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const { themePreference, notificationsEnabled, currentPassword, newPassword } = req.body;

    if (themePreference) {
      student.themePreference = themePreference;
    }

    if (notificationsEnabled !== undefined) {
      student.notificationsEnabled = notificationsEnabled;
    }

    // Change Password logic
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Please provide current password to change password' });
      }

      const isMatch = await bcrypt.compare(currentPassword, student.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ message: 'Incorrect current password' });
      }

      const salt = await bcrypt.genSalt(10);
      student.passwordHash = await bcrypt.hash(newPassword, salt);
    }

    const updatedStudent = await student.save();
    res.json({
      _id: updatedStudent._id,
      name: updatedStudent.name,
      email: updatedStudent.email,
      role: updatedStudent.role,
      enrolledYear: updatedStudent.enrolledYear,
      profileImage: updatedStudent.profileImage,
      themePreference: updatedStudent.themePreference,
      notificationsEnabled: updatedStudent.notificationsEnabled,
      subscriptionPlan: updatedStudent.subscriptionPlan,
      subscriptionExpiry: updatedStudent.subscriptionExpiry,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upgrade student subscription plan to Premium (Mock payment / upgrade)
// @route   POST /api/student-profile/upgrade
// @access  Private/Student
export const upgradePlan = async (req: Request, res: Response) => {
  try {
    const student = await User.findById((req as any).user._id);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    student.subscriptionPlan = 'premium';
    
    // Set subscription expiry to exactly 1 year from now
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    student.subscriptionExpiry = expiryDate;

    const updatedStudent = await student.save();
    res.json({
      _id: updatedStudent._id,
      subscriptionPlan: updatedStudent.subscriptionPlan,
      subscriptionExpiry: updatedStudent.subscriptionExpiry,
      message: 'Plan successfully upgraded to Premium for 1 year!'
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit support ticket (contact admin, report issue, feedback)
// @route   POST /api/student-profile/support
// @access  Private/Student
export const submitSupportRequest = async (req: Request, res: Response) => {
  try {
    const { requestType, message } = req.body;

    if (!requestType || !message) {
      return res.status(400).json({ message: 'Please provide all required support fields' });
    }

    const supportRequest = await SupportRequest.create({
      student: (req as any).user._id,
      requestType,
      message,
    });

    res.status(201).json({
      _id: supportRequest._id,
      requestType: supportRequest.requestType,
      message: supportRequest.message,
      createdAt: supportRequest.createdAt,
      status: 'success'
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
