import { Request, Response } from 'express';
import Topic from '../models/Topic';
import Subtopic from '../models/Subtopic';

export const getTopics = async (req: Request, res: Response) => {
  try {
    let query = {};
    if (req.params.subjectId) {
      query = { subject: req.params.subjectId };
    }
    const topics = await Topic.find(query).sort('order');
    res.json(topics);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createTopic = async (req: Request, res: Response) => {
  try {
    const topic = new Topic({ ...req.body, subject: req.params.subjectId });
    const createdTopic = await topic.save();
    res.status(201).json(createdTopic);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateTopic = async (req: Request, res: Response) => {
  try {
    const topic = await Topic.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!topic) return res.status(404).json({ message: 'Topic not found' });
    res.json(topic);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteTopic = async (req: Request, res: Response) => {
  try {
    const topic = await Topic.findByIdAndDelete(req.params.id);
    if (!topic) return res.status(404).json({ message: 'Topic not found' });
    
    // Also delete subtopics under this topic
    await Subtopic.deleteMany({ topic: req.params.id });

    res.json({ message: 'Topic and subtopics removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
