import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IChatMessage {
  id: string;
  senderId: 'user' | 'character';
  content: string;
  timestamp: Date;
}

export interface IChatSession extends Document {
  userId: mongoose.Types.ObjectId;
  characterId: number;
  messages: IChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    id: { type: String, required: true },
    senderId: { type: String, enum: ['user', 'character'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ChatSessionSchema = new Schema<IChatSession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    characterId: {
      type: Number,
      required: true,
      index: true,
    },
    messages: {
      type: [ChatMessageSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
ChatSessionSchema.index({ userId: 1, characterId: 1 }, { unique: true });

// Only access mongoose.models if mongoose is available (not in Edge Runtime)
const ChatSession: Model<IChatSession> =
  typeof mongoose !== 'undefined' && mongoose.models?.ChatSession
    ? mongoose.models.ChatSession
    : (typeof mongoose !== 'undefined' ? mongoose.model<IChatSession>('ChatSession', ChatSessionSchema) : null as any);

export default ChatSession;

