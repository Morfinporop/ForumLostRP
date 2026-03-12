import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Category, Channel, Post, Reply, ForumStats, User } from '../types/forum';

const getGuestId = (): string => {
  if (typeof window === 'undefined') return 'guest_server';
  let guestId = localStorage.getItem('lostRP_guestId');
  if (!guestId) {
    guestId = 'guest_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('lostRP_guestId', guestId);
  }
  return guestId;
};

interface ForumState {
  categories: Category[];
  stats: ForumStats;
  currentUser: User | null;
  guestId: string;
  
  addCategory: (category: Omit<Category, 'id' | 'createdAt' | 'channels' | 'order'>) => void;
  deleteCategory: (categoryId: string) => void;
  updateCategory: (categoryId: string, data: Partial<Category>) => void;
  
  addChannel: (categoryId: string, channel: Omit<Channel, 'id' | 'createdAt' | 'posts' | 'order' | 'categoryId'>) => void;
  deleteChannel: (categoryId: string, channelId: string) => void;
  
  addPost: (channelId: string, post: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'replies' | 'likedBy' | 'viewedBy' | 'isPinned' | 'isClosed' | 'channelId'>) => void;
  deletePost: (channelId: string, postId: string) => void;
  togglePostLike: (channelId: string, postId: string) => void;
  addPostView: (channelId: string, postId: string) => void;
  togglePinPost: (channelId: string, postId: string) => void;
  toggleClosePost: (channelId: string, postId: string) => void;
  
  addReply: (channelId: string, postId: string, reply: Omit<Reply, 'id' | 'createdAt' | 'likedBy' | 'postId'>) => void;
  deleteReply: (channelId: string, postId: string, replyId: string) => void;
  toggleReplyLike: (channelId: string, postId: string, replyId: string) => void;
  
  getChannel: (channelId: string) => Channel | undefined;
  getPost: (channelId: string, postId: string) => Post | undefined;
  getCategory: (categoryId: string) => Category | undefined;
  getCategoryByChannelId: (channelId: string) => Category | undefined;
}

export const useForumStore = create<ForumState>()(
  persist(
    (set, get) => ({
      categories: [],
      stats: {
        totalPosts: 0,
        totalReplies: 0,
        totalMembers: 0,
        onlineMembers: 0,
      },
      currentUser: null,
      guestId: getGuestId(),

      addCategory: (categoryData) => {
        const newCategory: Category = {
          ...categoryData,
          id: 'cat_' + Date.now(),
          channels: [],
          createdAt: new Date().toISOString(),
          order: get().categories.length,
        };
        set((state) => ({
          categories: [...state.categories, newCategory],
        }));
      },

      deleteCategory: (categoryId) => {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== categoryId),
        }));
      },

      updateCategory: (categoryId, data) => {
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === categoryId ? { ...c, ...data } : c
          ),
        }));
      },

      addChannel: (categoryId, channelData) => {
        const category = get().categories.find((c) => c.id === categoryId);
        const newChannel: Channel = {
          ...channelData,
          id: 'ch_' + Date.now(),
          categoryId,
          posts: [],
          createdAt: new Date().toISOString(),
          order: category?.channels.length || 0,
        };
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === categoryId
              ? { ...c, channels: [...c.channels, newChannel] }
              : c
          ),
        }));
      },

      deleteChannel: (categoryId, channelId) => {
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === categoryId
              ? { ...c, channels: c.channels.filter((ch) => ch.id !== channelId) }
              : c
          ),
        }));
      },

      addPost: (channelId, postData) => {
        const now = new Date().toISOString();
        const newPost: Post = {
          ...postData,
          id: 'post_' + Date.now(),
          channelId,
          likedBy: [],
          viewedBy: [],
          replies: [],
          isPinned: false,
          isClosed: false,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? { ...ch, posts: [...ch.posts, newPost] }
                : ch
            ),
          })),
          stats: {
            ...state.stats,
            totalPosts: state.stats.totalPosts + 1,
          },
        }));
      },

      deletePost: (channelId, postId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? { ...ch, posts: ch.posts.filter((p) => p.id !== postId) }
                : ch
            ),
          })),
          stats: {
            ...state.stats,
            totalPosts: Math.max(0, state.stats.totalPosts - 1),
          },
        }));
      },

      togglePostLike: (channelId, postId) => {
        const visitorId = get().guestId;
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId
                        ? {
                            ...p,
                            likedBy: p.likedBy.includes(visitorId)
                              ? p.likedBy.filter((id) => id !== visitorId)
                              : [...p.likedBy, visitorId],
                          }
                        : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      addPostView: (channelId, postId) => {
        const visitorId = get().guestId;
        const post = get().getPost(channelId, postId);
        if (post && !post.viewedBy.includes(visitorId)) {
          set((state) => ({
            categories: state.categories.map((c) => ({
              ...c,
              channels: c.channels.map((ch) =>
                ch.id === channelId
                  ? {
                      ...ch,
                      posts: ch.posts.map((p) =>
                        p.id === postId
                          ? { ...p, viewedBy: [...p.viewedBy, visitorId] }
                          : p
                      ),
                    }
                  : ch
              ),
            })),
          }));
        }
      },

      togglePinPost: (channelId, postId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId ? { ...p, isPinned: !p.isPinned } : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      toggleClosePost: (channelId, postId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId ? { ...p, isClosed: !p.isClosed } : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      addReply: (channelId, postId, replyData) => {
        const newReply: Reply = {
          ...replyData,
          id: 'reply_' + Date.now(),
          postId,
          likedBy: [],
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId
                        ? { ...p, replies: [...p.replies, newReply], updatedAt: new Date().toISOString() }
                        : p
                    ),
                  }
                : ch
            ),
          })),
          stats: {
            ...state.stats,
            totalReplies: state.stats.totalReplies + 1,
          },
        }));
      },

      deleteReply: (channelId, postId, replyId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId
                        ? { ...p, replies: p.replies.filter((r) => r.id !== replyId) }
                        : p
                    ),
                  }
                : ch
            ),
          })),
          stats: {
            ...state.stats,
            totalReplies: Math.max(0, state.stats.totalReplies - 1),
          },
        }));
      },

      toggleReplyLike: (channelId, postId, replyId) => {
        const visitorId = get().guestId;
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId
                        ? {
                            ...p,
                            replies: p.replies.map((r) =>
                              r.id === replyId
                                ? {
                                    ...r,
                                    likedBy: r.likedBy.includes(visitorId)
                                      ? r.likedBy.filter((id) => id !== visitorId)
                                      : [...r.likedBy, visitorId],
                                  }
                                : r
                            ),
                          }
                        : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      getChannel: (channelId) => {
        for (const category of get().categories) {
          const channel = category.channels.find((ch) => ch.id === channelId);
          if (channel) return channel;
        }
        return undefined;
      },

      getPost: (channelId, postId) => {
        const channel = get().getChannel(channelId);
        return channel?.posts.find((p) => p.id === postId);
      },

      getCategory: (categoryId) => {
        return get().categories.find((c) => c.id === categoryId);
      },

      getCategoryByChannelId: (channelId) => {
        return get().categories.find((c) => 
          c.channels.some((ch) => ch.id === channelId)
        );
      },
    }),
    {
      name: 'lostRP-forum-storage',
    }
  )
);

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} мин. назад`;
  if (hours < 24) return `${hours} ч. назад`;
  if (days < 7) return `${days} дн. назад`;
  
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
};

export const formatFullDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
