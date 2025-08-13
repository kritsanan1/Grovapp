export interface DashboardStats {
  totalPosts: number;
  successfulPosts: number;
  totalReach: number;
  totalEngagement: number;
}

export interface AiSuggestion {
  id: string;
  suggestion: string;
  type: 'content' | 'hashtag' | 'improvement';
}

export interface PostFormData {
  content: string;
  platforms: string[];
  category: string;
  mediaUrl?: string;
  mediaType?: string;
  scheduledAt?: Date;
  isScheduled: boolean;
}

export interface PlatformConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  connected: boolean;
}
