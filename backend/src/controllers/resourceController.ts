import { Request, Response } from 'express';
import Resource from '../models/Resource';

export const getResources = async (req: Request, res: Response) => {
  try {
    let query = {};
    // If type is provided in query params (e.g., ?type=video), filter by it
    if (req.query.type) {
      query = { type: req.query.type };
    }
    // If subtopicId is in params, filter by it
    if (req.params.subtopicId) {
      query = { ...query, subtopic: req.params.subtopicId };
    }
    const resources = await Resource.find(query).sort('order').populate('subtopic', 'name');
    res.json(resources);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getResourcesBySubtopic = async (req: Request, res: Response) => {
  try {
    const resources = await Resource.find({ subtopic: req.params.subtopicId }).sort('order');
    res.json(resources);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getResourceById = async (req: Request, res: Response) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    res.json(resource);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createResource = async (req: Request, res: Response) => {
  try {
    const resource = new Resource({ ...req.body, subtopic: req.params.subtopicId });
    const createdResource = await resource.save();
    res.status(201).json(createdResource);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateResource = async (req: Request, res: Response) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    res.json(resource);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteResource = async (req: Request, res: Response) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    res.json({ message: 'Resource removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
