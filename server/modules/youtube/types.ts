export interface YouTubeAccount {
  id: string; // YouTube Channel ID
  email?: string;
  channelName: string;
  handle: string;
  avatar?: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  connectedAt: string;
}

export interface YouTubeSyncJob {
  id: string;
  channelId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: string;
  completedAt?: string;
  recordsSyncedCount: number;
  error?: string;
  updatedAt?: string;
}

export interface YouTubeChannelSnapshot {
  id: string;
  channelId: string;
  timestamp: string;
  subscribers: number;
  views: number;
  watchTime: number;
  ctr: number;
}

export interface YouTubeVideoSnapshot {
  id: string;
  videoId: string;
  channelId: string;
  timestamp: string;
  title: string;
  description: string;
  publishedAt: string;
  views: number;
  likes: number;
  comments: number;
  ctr: number;
  averageViewDuration?: number;
  averagePercentageViewed?: number;
  tags?: string[];
}

export interface YouTubeModuleDB {
  youtube_accounts: YouTubeAccount[];
  youtube_sync_jobs: YouTubeSyncJob[];
  youtube_channel_snapshots: YouTubeChannelSnapshot[];
  youtube_video_snapshots: YouTubeVideoSnapshot[];
}
