import mongoose, { Document, Schema } from 'mongoose';

export interface IActivityLog extends Document {
  admin: mongoose.Types.ObjectId;
  adminName: string;
  action: string;
  details: string;
  ipAddress?: string;
  createdAt: Date;
}

const activityLogSchema: Schema = new Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    adminName: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      required: true, // e.g., 'LOGIN', 'UPDATE_SETTINGS', 'BACKUP_DB'
    },
    details: {
      type: String,
      required: true,
    },
    ipAddress: {
      type: String,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);
