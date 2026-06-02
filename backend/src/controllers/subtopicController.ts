import { Request, Response } from 'express';
import Subtopic from '../models/Subtopic';
import Resource from '../models/Resource';

export const getSubtopics = async (req: Request, res: Response) => {
  try {
    let query = {};
    if (req.params.topicId) {
      query = { topic: req.params.topicId };
    }
    const subtopics = await Subtopic.find(query).sort('order').populate('topic', 'name');
    res.json(subtopics);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getSubtopicsByTopic = async (req: Request, res: Response) => {
  try {
    const subtopics = await Subtopic.find({ topic: req.params.topicId }).sort('order');
    res.json(subtopics);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createSubtopic = async (req: Request, res: Response) => {
  try {
    const subtopic = new Subtopic({ ...req.body, topic: req.params.topicId });
    const createdSubtopic = await subtopic.save();
    res.status(201).json(createdSubtopic);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateSubtopic = async (req: Request, res: Response) => {
  try {
    const subtopic = await Subtopic.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!subtopic) return res.status(404).json({ message: 'Subtopic not found' });
    res.json(subtopic);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteSubtopic = async (req: Request, res: Response) => {
  try {
    const subtopic = await Subtopic.findByIdAndDelete(req.params.id);
    if (!subtopic) return res.status(404).json({ message: 'Subtopic not found' });
    
    // Also delete resources under this subtopic
    await Resource.deleteMany({ subtopic: req.params.id });

    res.json({ message: 'Subtopic and resources removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
