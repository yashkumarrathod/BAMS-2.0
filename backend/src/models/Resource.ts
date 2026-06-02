import mongoose, { Document, Schema } from 'mongoose';

export enum ResourceType {
  VIDEO = 'video',
  PDF = 'pdf',
  NOTE = 'note',
  MCQ = 'mcq',
}

export interface IResource extends Document {
  subtopic: mongoose.Types.ObjectId;
  title: string;
  type: ResourceType;
  content: string; // URL for video/pdf, HTML/Markdown for note, JSON for MCQ
  thumbnail?: string;
  order: number;
  duration?: number; // for videos (in seconds)
  createdAt: Date;
  updatedAt: Date;
}

const resourceSchema: Schema = new Schema(
  {
    subtopic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subtopic',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(ResourceType),
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
    },
    order: {
      type: Number,
      default: 0,
    },
    duration: {
      type: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IResource>('Resource', resourceSchema);
