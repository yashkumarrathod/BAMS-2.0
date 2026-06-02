import { Request, Response } from 'express';
import Subject from '../models/Subject';

export const getSubjects = async (req: Request, res: Response) => {
  try {
    const subjects = await Subject.find().sort('order');
    res.json(subjects);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getSubjectsByYear = async (req: Request, res: Response) => {
  const { year } = req.params;
  try {
    const subjects = await Subject.find({ year }).sort('order');
    res.json(subjects);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createSubject = async (req: Request, res: Response) => {
  try {
    const subject = new Subject(req.body);
    const createdSubject = await subject.save();
    res.status(201).json(createdSubject);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateSubject = async (req: Request, res: Response) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    res.json(subject);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteSubject = async (req: Request, res: Response) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    res.json({ message: 'Subject removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
