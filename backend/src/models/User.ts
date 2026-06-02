import mongoose, { Document, Schema } from 'mongoose';

export enum UserRole {
  ADMIN = 'admin',
  STUDENT = 'student',
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  enrolledYear?: string; // e.g., '1st Year', '2nd Year', 'Final Year'
  phoneNumber?: string;
  profileImage?: string;
  status: 'active' | 'blocked';
  themePreference?: 'light' | 'dark';
  notificationsEnabled?: boolean;
  subscriptionPlan?: 'free' | 'premium';
  subscriptionExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.STUDENT,
    },
    enrolledYear: {
      type: String,
    },
    phoneNumber: {
      type: String,
    },
    profileImage: {
      type: String,
    },
    status: {
      type: String,
      enum: ['active', 'blocked'],
      default: 'active',
    },
    themePreference: {
      type: String,
      enum: ['light', 'dark'],
      default: 'dark',
    },
    notificationsEnabled: {
      type: Boolean,
      default: true,
    },
    subscriptionPlan: {
      type: String,
      enum: ['free', 'premium'],
      default: 'free',
    },
    subscriptionExpiry: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', userSchema);
