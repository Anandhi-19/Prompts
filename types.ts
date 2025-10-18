
export enum Role {
  User = 'user',
  AI = 'ai',
}

export enum Level {
  Beginner = 'Beginner',
  Pro = 'Pro',
  Advanced = 'Advanced',
  Plus = 'Plus',
}

export interface Attachment {
  dataUrl: string; // The full Data URL for rendering
  name: string;
  type: string;
}

export interface AIMessageContent {
  prompt: string;
  suggestions: string[];
}

export type MessageContent = string | AIMessageContent;

export interface Message {
  id: string;
  role: Role;
  content: MessageContent;
  level?: Level; // Optional, only for AI messages
  attachments?: Attachment[];
  feedback?: 'liked' | 'disliked' | null;
}

export interface ChatSession {
  id:string;
  title: string;
  messages: Message[];
}