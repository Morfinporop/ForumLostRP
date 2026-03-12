export type UserRole = 'guest' | 'user' | 'moderator' | 'admin' | 'owner';

export interface User {
  id: string;
  username: string;
  avatar: string;
  role: UserRole;
  reputation: number;
  postsCount: number;
  joinedAt: string;
  lastOnline: string;
  banner?: string;
  bio?: string;
  steamId?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  channels: Channel[];
  createdAt: string;
  order: number;
}

export interface Channel {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  posts: Post[];
  createdAt: string;
  order: number;
}

export interface Post {
  id: string;
  channelId: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: UserRole;
  media: MediaFile[];
  likedBy: string[];
  viewedBy: string[];
  replies: Reply[];
  isPinned: boolean;
  isClosed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Reply {
  id: string;
  postId: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: UserRole;
  media: MediaFile[];
  likedBy: string[];
  createdAt: string;
}

export interface MediaFile {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
}

export interface ForumStats {
  totalPosts: number;
  totalReplies: number;
  totalMembers: number;
  onlineMembers: number;
}

export interface NavigationState {
  page: 'home' | 'channel' | 'post' | 'policy' | 'terms' | 'about' | 'profile' | 'admin';
  channelId?: string;
  postId?: string;
  categoryId?: string;
}
