export interface Post {
  _id: string;
  status: string;
  scheduledFor: string;
  updatedAt?: string;
  content?: string;
  platforms?: string[];
  mediaType?: "image" | "video";
}

export interface SocialAccount {
  _id: string;
  handle: string;
  platform: string;
  status: string;
  avatarUrl?: string;
}

export interface Generation {
  _id: string;
  prompt: string;
  content: string;
  createdAt: string;
  tone?: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
}
