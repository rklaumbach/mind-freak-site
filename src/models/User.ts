import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  name?: string;
  isSubscribed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      trim: true,
    },
    isSubscribed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Only access mongoose.models if mongoose is available (not in Edge Runtime)
const User: Model<IUser> = 
  typeof mongoose !== 'undefined' && mongoose.models?.User 
    ? mongoose.models.User 
    : (typeof mongoose !== 'undefined' ? mongoose.model<IUser>('User', UserSchema) : null as any);

export default User;

