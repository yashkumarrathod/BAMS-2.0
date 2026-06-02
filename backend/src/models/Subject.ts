import mongoose, { Document, Schema } from 'mongoose';

export interface ISubject extends Document {
  name: string;
  year: string; // e.g., '1st Year', '2nd Year', 'Final Year'
  icon: string; // URL or icon name
  description?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const subjectSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: String,
      required: true,
      enum: ['1st Year', '2nd Year', 'Final Year'],
    },
    icon: {
      type: String,
      default: 'BookOpen', // default icon identifier
    },
    description: {
      type: String,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model<ISubject>('Subject', subjectSchema);
