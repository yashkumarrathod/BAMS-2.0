import mongoose, { Document, Schema } from 'mongoose';

export interface ISupportRequest extends Document {
  student: mongoose.Types.ObjectId;
  requestType: 'contact_admin' | 'report_issue' | 'feedback';
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

const supportRequestSchema: Schema = new Schema(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requestType: {
      type: String,
      enum: ['contact_admin', 'report_issue', 'feedback'],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model<ISupportRequest>('SupportRequest', supportRequestSchema);
