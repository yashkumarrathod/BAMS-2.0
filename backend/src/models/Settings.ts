import mongoose, { Document, Schema } from 'mongoose';

export interface ISettings extends Document {
  websiteName: string;
  websiteLogo?: string; // Base64 or URL
  contactEmail?: string;
  contactPhone?: string;
  footerText?: string;
  sessionTimeout: number; // in minutes
  passwordExpiry: number; // in days
  defaultTheme: "light" | "dark";
  primaryColor: string;
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema: Schema = new Schema(
  {
    websiteName: {
      type: String,
      required: true,
      default: 'Ayuverse 360°',
    },
    websiteLogo: {
      type: String,
    },
    contactEmail: {
      type: String,
    },
    contactPhone: {
      type: String,
    },
    footerText: {
      type: String,
      default: '© 2026 Ayuverse 360°. All rights reserved.',
    },
    sessionTimeout: {
      type: Number,
      required: true,
      default: 30,
    },
    passwordExpiry: {
      type: Number,
      required: true,
      default: 90,
    },
    defaultTheme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
    primaryColor: {
      type: String,
      default: 'blue',
    },
  },
  { timestamps: true }
);

export default mongoose.model<ISettings>('Settings', settingsSchema);
