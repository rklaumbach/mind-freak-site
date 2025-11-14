export interface PersonalityTraits {
  extraversion: number; // 1-10
  neuroticism: number; // 1-10
  agreeableness: number; // 1-10
  openMindedness: number; // 1-10
}

export interface Character {
  id: number;
  name: string;
  nationality: string;
  age: number;
  personalityTraits: PersonalityTraits;
  hobbies: string[];
  bio: string;
  keyPersonalityNotes: string[];
  profileImage: string;
  gallery: string[]; // Array of image/video URLs (blob URLs)
  currentXP: number;
  maxXP: number;
  level: number;
  voiceId?: string; // ElevenLabs voice ID for TTS
}

export interface ChatMessage {
  id: string;
  senderId: 'user' | 'character';
  content: string;
  timestamp: Date;
  characterId?: number;
}

export interface ChatSession {
  characterId: number;
  messages: ChatMessage[];
  lastActivity: Date;
}
