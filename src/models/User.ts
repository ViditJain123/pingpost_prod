import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  linkedinId: string;
  firstName: string;
  lastName: string;
  email: string;
  provider: 'linkedin';
  profilePicture?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date;
}

const UserSchema = new Schema<IUser>({
  linkedinId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  provider: {
    type: String,
    required: true,
    enum: ['linkedin'],
    default: 'linkedin'
  },
  profilePicture: {
    type: String,
    required: false
  },
  lastLoginAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // This adds createdAt and updatedAt automatically
});

// Create indexes for better query performance
UserSchema.index({ linkedinId: 1 });
UserSchema.index({ email: 1 });

// Prevent multiple compilations in development
const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;