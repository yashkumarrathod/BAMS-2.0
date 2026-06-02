import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User, { UserRole } from '../models/User';

const escapeRegex = (text: string) => {
  return text.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
};

// @desc    Get all students (with search, filter, pagination)
// @route   GET /api/students
// @access  Private/Admin
export const getStudents = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const query: any = { role: UserRole.STUDENT };

    // Search query (name or email)
    if (req.query.search) {
      const escapedSearch = escapeRegex(req.query.search as string);
      const searchRegex = new RegExp(escapedSearch, 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex }
      ];
    }

    // Filter by year
    if (req.query.year) {
      query.enrolledYear = req.query.year;
    }

    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    const totalStudents = await User.countDocuments(query);
    const students = await User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      students,
      page,
      pages: Math.ceil(totalStudents / limit),
      total: totalStudents,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private/Admin
export const getStudentById = async (req: Request, res: Response) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: UserRole.STUDENT }).select('-passwordHash');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a new student
// @route   POST /api/students
// @access  Private/Admin
export const createStudent = async (req: Request, res: Response) => {
  const { name, email, password, phoneNumber, enrolledYear, profileImage } = req.body;

  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const studentExists = await User.findOne({ email });
    if (studentExists) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const student = await User.create({
      name,
      email,
      passwordHash,
      role: UserRole.STUDENT,
      enrolledYear,
      phoneNumber,
      profileImage,
      status: 'active',
    });

    res.status(201).json({
      _id: student._id,
      name: student.name,
      email: student.email,
      enrolledYear: student.enrolledYear,
      phoneNumber: student.phoneNumber,
      profileImage: student.profileImage,
      status: student.status,
      createdAt: student.createdAt,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update student details
// @route   PUT /api/students/:id
// @access  Private/Admin
export const updateStudent = async (req: Request, res: Response) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: UserRole.STUDENT });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const { name, email, password, phoneNumber, enrolledYear, profileImage, status } = req.body;

    // Check if email is updated and is unique
    if (email && email !== student.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email is already in use by another user' });
      }
      student.email = email;
    }

    if (name) student.name = name;
    if (phoneNumber !== undefined) student.phoneNumber = phoneNumber;
    if (enrolledYear !== undefined) student.enrolledYear = enrolledYear;
    if (profileImage !== undefined) student.profileImage = profileImage;
    if (status) student.status = status;

    // Hash new password if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      student.passwordHash = await bcrypt.hash(password, salt);
    }

    const updatedStudent = await student.save();

    res.json({
      _id: updatedStudent._id,
      name: updatedStudent.name,
      email: updatedStudent.email,
      enrolledYear: updatedStudent.enrolledYear,
      phoneNumber: updatedStudent.phoneNumber,
      profileImage: updatedStudent.profileImage,
      status: updatedStudent.status,
      updatedAt: updatedStudent.updatedAt,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private/Admin
export const deleteStudent = async (req: Request, res: Response) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: UserRole.STUDENT });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await student.deleteOne();
    res.json({ message: 'Student removed successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
