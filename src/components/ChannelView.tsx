import { useState } from 'react';
import { NavigationState, Post } from '../types/forum';
import { useForumStore, formatDate } from '../store/forumStore';
import CreatePostModal from './CreatePostModal';

interface ChannelViewProps {
  channelId: string;
  setNavigation: (nav: NavigationState) => void;
}

export default function ChannelView({ channelId, setNavigation }: ChannelViewProps) {
  const { getChannel, getCategoryByChannelId } = useForumStore();
  const [showCreatePost, setShowCreatePost] = useState(false);

  const channel = getChannel(channelId);
  const category = getCategoryByChannelId(channelId);

  if (!channel) {
    return (
      <div className="glass-strong rounded-2xl p-8 sm:p-12 text-center animate-fade-in gradient-border">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl icon-box mx-auto mb-4 flex items-center justify-center">
          <img src="https://api.iconify.design/ph:warning-bold.svg?color=%23f87171" alt="" className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>
        <p className="text-neutral-400 mb-4">Канал не найден</p>
        <button
          onClick={() => setNavigation({ page: 'home' })}
          className="btn-secondary px-6 py-2.5 rounded-xl font-medium"
        >
          На главную
        </button>
      </div>
    );
  }

  const sortedPosts = [...channel.posts].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-4 sm:space-y-5 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs sm:text-sm flex-wrap">
        <button
          onClick={() => setNavigation({ page: 'home' })}
          className="text-neutral-500 hover:text-white transition-colors font-medium"
        >
          Главная
        </button>
        <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-3 h-3 sm:w-4 sm:h-4" />
        {category && (
          <>
            <span className="text-neutral-500 truncate max-w-[100px] sm:max-w-none">{category.name}</span>
            <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-3 h-3 sm:w-4 sm:h-4" />
          </>
        )}
        <span className="text-white font-medium truncate max-w-[150px] sm:max-w-none">{channel.name}</span>
      </div>

      {/* Channel Header */}
      <div className="glass-strong rounded-2xl p-5 sm:p-6 gradient-border">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:hash-bold.svg?color=%23ffffff" alt="" className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gradient mb-1">{channel.name}</h1>
              <p className="text-neutral-400 text-sm">{channel.description || 'Без описания'}</p>
            </div>
          </div>
          <button
            onClick={() => setShowCreatePost(true)}
            className="btn-primary w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-xl flex items-center justify-center gap-2 shrink-0 font-semibold shine text-sm sm:text-base"
          >
            <img src="https://api.iconify.design/ph:plus-bold.svg?color=%230a0a0a" alt="" className="w-4 h-4 sm:w-5 sm:h-5" />
            Создать тему
          </button>
        </div>
      </div>

      {/* Posts List */}
      <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
        {sortedPosts.length === 0 ? (
          <div className="p-10 sm:p-16 text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl icon-box mx-auto mb-4 sm:mb-5 flex items-center justify-center">
              <img 
                src="https://api.iconify.design/ph:chat-centered-text-bold.svg?color=%23404040" 
                alt="" 
                className="w-8 h-8 sm:w-10 sm:h-10"
              />
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">Пока нет тем</h3>
            <p className="text-neutral-500 mb-5 sm:mb-6 text-sm">В этом канале ещё нет ни одной темы</p>
            <button
              onClick={() => setShowCreatePost(true)}
              className="btn-primary px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold shine text-sm sm:text-base"
            >
              Создать первую тему
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {sortedPosts.map((post, index) => (
              <PostRow
                key={post.id}
                post={post}
                channelId={channelId}
                setNavigation={setNavigation}
                index={index}
              />
            ))}
          </div>
        )}
      </div>

      {showCreatePost && (
        <CreatePostModal
          channelId={channelId}
          onClose={() => setShowCreatePost(false)}
        />
      )}
    </div>
  );
}

function PostRow({
  post,
  channelId,
  setNavigation,
  index,
}: {
  post: Post;
  channelId: string;
  setNavigation: (nav: NavigationState) => void;
  index: number;
}) {
  const { guestId } = useForumStore();
  const isLiked = post.likedBy.includes(guestId);

  return (
    <button
      onClick={() => setNavigation({ page: 'post', channelId, postId: post.id })}
      className="w-full p-4 sm:p-5 flex items-start gap-3 sm:gap-5 hover:bg-white/4 transition-all text-left post-card animate-fade-in"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      {/* Author Avatar */}
      <img
        src={post.authorAvatar || `https://api.dicebear.com/7.x/initials/svg?seed=${post.authorName}&backgroundColor=1a1a1a`}
        alt={post.authorName}
        className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl shrink-0 avatar"
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 sm:mb-1.5 flex-wrap">
          {post.isPinned && (
            <span className="tag text-[10px] sm:text-xs flex items-center gap-1 bg-amber-500/20 border-amber-500/30 text-amber-400">
              <img src="https://api.iconify.design/ph:push-pin-bold.svg?color=%23fbbf24" alt="" className="w-3 h-3" />
              Закреп
            </span>
          )}
          {post.isClosed && (
            <span className="tag text-[10px] sm:text-xs flex items-center gap-1 bg-red-500/20 border-red-500/30 text-red-400">
              <img src="https://api.iconify.design/ph:lock-bold.svg?color=%23f87171" alt="" className="w-3 h-3" />
              Закрыто
            </span>
          )}
          <h3 className="font-semibold text-white truncate text-sm sm:text-base">{post.title}</h3>
        </div>
        <p className="text-xs sm:text-sm text-neutral-500 line-clamp-1">{post.content}</p>
        <div className="flex items-center gap-2 sm:gap-3 mt-2 sm:mt-3 text-[10px] sm:text-xs text-neutral-600">
          <span className="flex items-center gap-1 sm:gap-1.5">
            <img 
              src={post.authorAvatar || `https://api.dicebear.com/7.x/initials/svg?seed=${post.authorName}&backgroundColor=1a1a1a`}
              alt=""
              className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
            />
            {post.authorName}
          </span>
          <span className="w-1 h-1 rounded-full bg-neutral-700" />
          <span>{formatDate(post.createdAt)}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="hidden sm:flex items-center gap-3 sm:gap-5 text-sm shrink-0">
        <div className="flex items-center gap-2 text-neutral-500">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg icon-box flex items-center justify-center">
            <img src="https://api.iconify.design/ph:chat-bold.svg?color=%23707070" alt="" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <span className="font-medium text-xs sm:text-sm">{post.replies.length}</span>
        </div>
        <div className="flex items-center gap-2 text-neutral-500">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg icon-box flex items-center justify-center">
            <img src="https://api.iconify.design/ph:eye-bold.svg?color=%23707070" alt="" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <span className="font-medium text-xs sm:text-sm">{post.viewedBy.length}</span>
        </div>
        <div className={`flex items-center gap-2 ${isLiked ? 'text-red-400' : 'text-neutral-500'}`}>
          <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center ${isLiked ? 'bg-red-500/20' : 'icon-box'}`}>
            <img 
              src={isLiked 
                ? "https://api.iconify.design/ph:heart-fill.svg?color=%23f87171" 
                : "https://api.iconify.design/ph:heart-bold.svg?color=%23707070"
              } 
              alt="" 
              className="w-3.5 h-3.5 sm:w-4 sm:h-4" 
            />
          </div>
          <span className="font-medium text-xs sm:text-sm">{post.likedBy.length}</span>
        </div>
      </div>

      {/* Mobile Stats */}
      <div className="flex sm:hidden items-center gap-3 text-xs text-neutral-500 shrink-0">
        <span className="flex items-center gap-1">
          <img src="https://api.iconify.design/ph:chat-bold.svg?color=%23707070" alt="" className="w-3 h-3" />
          {post.replies.length}
        </span>
        <span className="flex items-center gap-1">
          <img 
            src={isLiked 
              ? "https://api.iconify.design/ph:heart-fill.svg?color=%23f87171" 
              : "https://api.iconify.design/ph:heart-bold.svg?color=%23707070"
            } 
            alt="" 
            className="w-3 h-3" 
          />
          {post.likedBy.length}
        </span>
      </div>

      {/* Arrow */}
      <div className="shrink-0 hidden md:block">
        <img 
          src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" 
          alt="" 
          className="w-4 h-4 sm:w-5 sm:h-5"
        />
      </div>
    </button>
  );
}
