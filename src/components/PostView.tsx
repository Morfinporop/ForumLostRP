import { useState, useEffect, useRef, useCallback } from 'react';
import { NavigationState, MediaFile, ReplyMark } from '../types/forum';
import { useForumStore, formatDate, formatFullDate } from '../store/forumStore';
import VideoPlayer from './VideoPlayer';

interface PostViewProps {
  channelId: string;
  postId: string;
  setNavigation: (nav: NavigationState) => void;
}

export default function PostView({ channelId, postId, setNavigation }: PostViewProps) {
  const {
    getPost, getChannel, getCategoryByChannelId,
    addReply, togglePostLike, toggleReplyLike,
    addPostView, togglePinPost, toggleClosePost,
    toggleHidePost, toggleLockPost, setReplyMark,
    deletePost, deleteReply, settings, guestId, currentUser
  } = useForumStore();

  const [replyContent, setReplyContent] = useState('');
  const [replyMedia, setReplyMedia] = useState<MediaFile[]>([]);
  const [viewedMedia, setViewedMedia] = useState<MediaFile | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [showMarkMenu, setShowMarkMenu] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const post = getPost(channelId, postId);
  const channel = getChannel(channelId);
  const category = getCategoryByChannelId(channelId);

  const visitorId = currentUser?.id || guestId;
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'owner' || currentUser?.role === 'moderator';

  useEffect(() => {
    if (post) addPostView(channelId, postId);
  }, [channelId, postId]);

  // Закрываем меню при клике вне
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      // Закрываем меню меток если клик вне
      const markMenus = document.querySelectorAll('[data-mark-menu]');
      let insideMark = false;
      markMenus.forEach(m => { if (m.contains(target)) insideMark = true; });
      if (!insideMark) setShowMarkMenu(null);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const processFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const validFiles = Array.from(files).filter(f => f.type.startsWith('image/') || f.type.startsWith('video/'));
    if (validFiles.length === 0) return;

    setUploadingCount(validFiles.length);
    try {
      const results = await Promise.all(
        validFiles.map(file => new Promise<{ url: string; type: 'image' | 'video' }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = e => resolve({ url: e.target?.result as string, type: file.type.startsWith('video') ? 'video' : 'image' });
          reader.onerror = reject;
          reader.readAsDataURL(file);
        }))
      );
      setReplyMedia(prev => [
        ...prev,
        ...results.map(r => ({ id: 'media_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9), type: r.type, url: r.url })),
      ]);
    } catch (e) {
      console.error('Ошибка загрузки', e);
    } finally {
      setUploadingCount(0);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  if (!post || !channel) {
    return (
      <div className="glass-strong rounded-2xl p-12 text-center animate-fade-in gradient-border">
        <div className="w-16 h-16 rounded-2xl icon-box mx-auto mb-4 flex items-center justify-center">
          <img src="https://api.iconify.design/ph:warning-bold.svg?color=%23f87171" alt="" className="w-8 h-8" />
        </div>
        <p className="text-neutral-400 mb-4">Тема не найдена</p>
        <button onClick={() => setNavigation({ page: 'home' })} className="btn-secondary px-6 py-2.5 rounded-xl font-medium">На главную</button>
      </div>
    );
  }

  if (post.isHidden && !isAdmin) {
    return (
      <div className="glass-strong rounded-2xl p-12 text-center animate-fade-in gradient-border">
        <div className="w-16 h-16 rounded-2xl bg-red-500/20 mx-auto mb-4 flex items-center justify-center">
          <img src="https://api.iconify.design/ph:eye-slash-bold.svg?color=%23f87171" alt="" className="w-8 h-8" />
        </div>
        <p className="text-neutral-400 mb-4">Эта тема скрыта</p>
        <button onClick={() => setNavigation({ page: 'channel', channelId })} className="btn-secondary px-6 py-2.5 rounded-xl font-medium">Назад</button>
      </div>
    );
  }

  const isLiked = post.likedBy.includes(visitorId);
  const canReply = !post.isClosed && !post.isLocked;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleReply = () => {
    if (!replyContent.trim() || !canReply || uploadingCount > 0) return;
    addReply(channelId, postId, {
      content: replyContent.trim(),
      authorId: currentUser?.id || guestId,
      authorName: currentUser?.username || 'Гость',
      authorAvatar: currentUser?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=Guest&backgroundColor=1a1a1a`,
      authorRole: currentUser?.role || 'guest',
      media: replyMedia,
    });
    setReplyContent('');
    setReplyMedia([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Правильное скачивание файлов
  const handleDownload = async (url: string, type: 'image' | 'video') => {
    try {
      const ext = type === 'video' ? 'mp4' : 'png';
      const filename = `LostRP_${type}_${Date.now()}.${ext}`;

      // Если это data URL — скачиваем напрямую
      if (url.startsWith('data:')) {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }

      // Для обычных URL — fetch blob
      const response = await fetch(url, { mode: 'cors' });
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch {
      // Fallback
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.download = `LostRP_${type}_${Date.now()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleSetMark = (replyId: string, mark: ReplyMark | undefined) => {
    setReplyMark(channelId, postId, replyId, mark);
    setShowMarkMenu(null);
  };

  const getMarkColor = (color: string) => {
    switch (color) {
      case 'green': return 'bg-green-500/20 border border-green-500/30 text-green-400';
      case 'red': return 'bg-red-500/20 border border-red-500/30 text-red-400';
      case 'yellow': return 'bg-yellow-500/20 border border-yellow-500/30 text-yellow-400';
      case 'blue': return 'bg-blue-500/20 border border-blue-500/30 text-blue-400';
      default: return 'bg-white/10 border border-white/20 text-white';
    }
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'owner': return 'Владелец';
      case 'admin': return 'Админ';
      case 'moderator': return 'Модератор';
      case 'user': return 'Игрок';
      default: return 'Гость';
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm flex-wrap">
        <button onClick={() => setNavigation({ page: 'home' })} className="text-neutral-500 hover:text-white transition-colors font-medium">Главная</button>
        <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-3 h-3" />
        {category && <><span className="text-neutral-500 truncate max-w-[120px]">{category.name}</span><img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-3 h-3" /></>}
        <button onClick={() => setNavigation({ page: 'channel', channelId })} className="text-neutral-500 hover:text-white transition-colors font-medium truncate max-w-[120px]">{channel.name}</button>
        <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-3 h-3" />
        <span className="text-white truncate max-w-xs font-medium">{post.title}</span>
      </div>

      {/* Post */}
      <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
        {/* Post Header */}
        <div className="p-5 border-b border-white/8">
          <div className="flex items-start justify-between gap-3 mb-3">
            {/* Статусы */}
            <div className="flex items-center gap-2 flex-wrap">
              {post.isPinned && (
                <span className="tag text-xs flex items-center gap-1.5 bg-amber-500/20 border-amber-500/30 text-amber-400">
                  <img src="https://api.iconify.design/ph:push-pin-bold.svg?color=%23fbbf24" alt="" className="w-3 h-3" />Закреплено
                </span>
              )}
              {post.isClosed && (
                <span className="tag text-xs flex items-center gap-1.5 bg-red-500/20 border-red-500/30 text-red-400">
                  <img src="https://api.iconify.design/ph:lock-bold.svg?color=%23f87171" alt="" className="w-3 h-3" />Закрыто
                </span>
              )}
              {post.isLocked && (
                <span className="tag text-xs flex items-center gap-1.5 bg-orange-500/20 border-orange-500/30 text-orange-400">
                  <img src="https://api.iconify.design/ph:lock-simple-bold.svg?color=%23f97316" alt="" className="w-3 h-3" />Без ответов
                </span>
              )}
              {post.isHidden && isAdmin && (
                <span className="tag text-xs flex items-center gap-1.5 bg-purple-500/20 border-purple-500/30 text-purple-400">
                  <img src="https://api.iconify.design/ph:eye-slash-bold.svg?color=%23a855f7" alt="" className="w-3 h-3" />Скрыто
                </span>
              )}
            </div>

            {/* Admin кнопки управления темой — ПРЯМО В ТЕМЕ */}
            {isAdmin && (
              <div className="flex items-center gap-1.5 shrink-0">
                {/* Закрепить */}
                <button
                  onClick={() => togglePinPost(channelId, postId)}
                  title={post.isPinned ? 'Открепить' : 'Закрепить'}
                  className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${post.isPinned ? 'bg-amber-500/20 text-amber-400' : 'hover:bg-white/10 text-neutral-500 hover:text-white'}`}
                >
                  <img src={`https://api.iconify.design/ph:push-pin${post.isPinned ? '-slash' : ''}-bold.svg?color=${post.isPinned ? '%23fbbf24' : '%23808080'}`} alt="" className="w-4 h-4" />
                </button>
                {/* Закрыть/Открыть */}
                <button
                  onClick={() => toggleClosePost(channelId, postId)}
                  title={post.isClosed ? 'Открыть тему' : 'Закрыть тему'}
                  className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${post.isClosed ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10 text-neutral-500 hover:text-white'}`}
                >
                  <img src={`https://api.iconify.design/ph:lock${post.isClosed ? '-open' : ''}-bold.svg?color=${post.isClosed ? '%23f87171' : '%23808080'}`} alt="" className="w-4 h-4" />
                </button>
                {/* Блокировать ответы */}
                <button
                  onClick={() => toggleLockPost(channelId, postId)}
                  title={post.isLocked ? 'Разрешить ответы' : 'Запретить ответы'}
                  className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${post.isLocked ? 'bg-orange-500/20 text-orange-400' : 'hover:bg-white/10 text-neutral-500 hover:text-white'}`}
                >
                  <img src={`https://api.iconify.design/ph:chat-slash-bold.svg?color=${post.isLocked ? '%23f97316' : '%23808080'}`} alt="" className="w-4 h-4" />
                </button>
                {/* Скрыть/Показать */}
                <button
                  onClick={() => toggleHidePost(channelId, postId)}
                  title={post.isHidden ? 'Показать' : 'Скрыть'}
                  className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${post.isHidden ? 'bg-purple-500/20 text-purple-400' : 'hover:bg-white/10 text-neutral-500 hover:text-white'}`}
                >
                  <img src={`https://api.iconify.design/ph:eye${post.isHidden ? '' : '-slash'}-bold.svg?color=${post.isHidden ? '%23a855f7' : '%23808080'}`} alt="" className="w-4 h-4" />
                </button>
                {/* Удалить */}
                <button
                  onClick={() => {
                    if (confirm('Удалить тему?')) {
                      deletePost(channelId, postId);
                      setNavigation({ page: 'channel', channelId });
                    }
                  }}
                  title="Удалить тему"
                  className="p-2 rounded-lg hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-all duration-200 hover:scale-105"
                >
                  <img src="https://api.iconify.design/ph:trash-bold.svg?color=%23808080" alt="" className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-gradient">{post.title}</h1>
        </div>

        {/* Post Content */}
        <div className="p-5 flex gap-5">
          {/* Автор — боковая колонка */}
          <div className="hidden sm:flex shrink-0 w-32 flex-col items-center text-center">
            <img src={post.authorAvatar} alt={post.authorName} className="w-16 h-16 rounded-2xl mb-3 avatar object-cover transition-transform duration-300 hover:scale-105" />
            <div className="text-sm font-semibold text-white mb-1 break-all">{post.authorName}</div>
            <span className={`badge badge-${post.authorRole}`}>{getRoleName(post.authorRole)}</span>
          </div>

          {/* Контент */}
          <div className="flex-1 min-w-0">
            {/* Мобильный автор */}
            <div className="flex sm:hidden items-center gap-3 mb-4">
              <img src={post.authorAvatar} alt={post.authorName} className="w-10 h-10 rounded-xl avatar object-cover" />
              <div>
                <div className="text-sm font-semibold text-white">{post.authorName}</div>
                <div className="text-xs text-neutral-500">{formatDate(post.createdAt)}</div>
              </div>
            </div>

            <p className="text-neutral-300 whitespace-pre-wrap leading-relaxed">{post.content}</p>

            {/* Медиа */}
            {post.media.length > 0 && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {post.media.map((m) => (
                  <button key={m.id} onClick={() => setViewedMedia(m)} className="relative aspect-square rounded-xl overflow-hidden glass-light transition-all duration-300 hover:scale-[1.03] hover:shadow-lg hover:shadow-white/10">
                    {m.type === 'image' ? (
                      <img src={m.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <video src={m.url} className="w-full h-full object-cover" />
                    )}
                    <div className="watermark text-[10px]">LostRP</div>
                    {m.type === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <img src="https://api.iconify.design/ph:play-fill.svg?color=%23ffffff" alt="" className="w-5 h-5 ml-0.5" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Footer поста */}
            <div className="mt-5 pt-4 border-t border-white/8 flex items-center justify-between gap-3 flex-wrap">
              <div className="hidden sm:block text-xs text-neutral-500">{formatFullDate(post.createdAt)}</div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => togglePostLike(channelId, postId)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200 hover:scale-105 ${isLiked ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'btn-secondary'}`}
                >
                  <img src={isLiked ? "https://api.iconify.design/ph:heart-fill.svg?color=%23f87171" : "https://api.iconify.design/ph:heart-bold.svg?color=%23a0a0a0"} alt="" className="w-4 h-4" />
                  <span className="font-medium text-sm">{post.likedBy.length}</span>
                </button>
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass-light text-sm text-neutral-400">
                  <img src="https://api.iconify.design/ph:eye-bold.svg?color=%23707070" alt="" className="w-4 h-4" />
                  <span className="font-medium">{post.viewedBy.length}</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass-light text-sm text-neutral-400">
                  <img src="https://api.iconify.design/ph:chat-bold.svg?color=%23707070" alt="" className="w-4 h-4" />
                  <span className="font-medium">{post.replies.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Форма ответа — СВЕРХУ */}
      {canReply ? (
        <div className="glass-strong rounded-2xl p-5 sm:p-6 gradient-border transition-all duration-300 hover:border-white/15">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:pencil-simple-bold.svg?color=%23ffffff" alt="" className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">Написать ответ</h3>
            {currentUser && <span className="ml-auto text-xs text-neutral-500">от имени {currentUser.username}</span>}
          </div>

          <textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Ваш ответ..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl input-field resize-none mb-4 transition-all duration-200 focus:ring-2 focus:ring-white/20"
          />

          <input ref={fileInputRef} type="file" accept="image/*,video/*" multiple onChange={handleFileChange} className="hidden" />

          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`drop-zone rounded-xl p-4 cursor-pointer flex items-center justify-center gap-3 mb-4 transition-all duration-200 ${dragOver ? 'drag-over scale-[1.01]' : ''}`}
          >
            <img src="https://api.iconify.design/ph:image-bold.svg?color=%23606060" alt="" className="w-5 h-5" />
            <span className="text-neutral-400 text-sm">Перетащите файлы или нажмите для выбора</span>
          </div>

          {uploadingCount > 0 && (
            <div className="flex items-center gap-3 p-4 rounded-xl glass-light mb-4">
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              <span className="text-neutral-300 text-sm">Загрузка файлов... ({uploadingCount})</span>
            </div>
          )}

          {replyMedia.length > 0 && (
            <div className="grid grid-cols-4 gap-2 mb-4">
              {replyMedia.map((m) => (
                <div key={m.id} className="relative aspect-square rounded-xl overflow-hidden glass-light group">
                  {m.type === 'image' ? (
                    <img src={m.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <video src={m.url} className="w-full h-full object-cover" />
                  )}
                  <div className="watermark text-[10px]">LostRP</div>
                  <button
                    type="button"
                    onClick={() => setReplyMedia(prev => prev.filter(item => item.id !== m.id))}
                    className="absolute top-1 right-1 p-1.5 bg-black/70 rounded-lg hover:bg-red-500/80 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <img src="https://api.iconify.design/ph:x-bold.svg?color=%23ffffff" alt="" className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <button
              onClick={handleReply}
              disabled={!replyContent.trim() || uploadingCount > 0}
              className="btn-primary px-6 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center gap-2 transition-all duration-200 hover:scale-105"
            >
              <img src="https://api.iconify.design/ph:paper-plane-tilt-bold.svg?color=%230a0a0a" alt="" className="w-4 h-4" />
              Отправить
            </button>
          </div>
        </div>
      ) : (
        <div className="glass-strong rounded-2xl p-8 text-center gradient-border">
          <div className="w-14 h-14 rounded-2xl bg-red-500/20 mx-auto mb-4 flex items-center justify-center">
            <img src="https://api.iconify.design/ph:lock-bold.svg?color=%23f87171" alt="" className="w-7 h-7" />
          </div>
          <p className="text-neutral-400">{post.isClosed ? 'Эта тема закрыта' : 'Ответы на эту тему запрещены'}</p>
        </div>
      )}

      {/* Ответы — СНИЗУ */}
      {post.replies.length > 0 && (
        <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
          <div className="p-5 border-b border-white/8 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl icon-box flex items-center justify-center">
              <img src="https://api.iconify.design/ph:chat-centered-text-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-white">Ответы ({post.replies.length})</h2>
          </div>
          <div className="divide-y divide-white/5">
            {post.replies.map((reply, index) => {
              const replyIsLiked = reply.likedBy.includes(visitorId);
              const isOwnReply = currentUser?.id === reply.authorId;
              const canDeleteReply = isAdmin || isOwnReply;

              return (
                <div
                  key={reply.id}
                  className="p-5 flex gap-5 animate-fade-in transition-all duration-300 hover:bg-white/[0.02]"
                  style={{ animationDelay: `${index * 0.04}s` }}
                >
                  {/* Автор ответа */}
                  <div className="hidden sm:flex shrink-0 w-32 flex-col items-center text-center">
                    <img src={reply.authorAvatar} alt={reply.authorName} className="w-12 h-12 rounded-xl mb-2 avatar object-cover transition-transform duration-300 hover:scale-105" />
                    <div className="text-sm font-semibold text-white mb-1 break-all">{reply.authorName}</div>
                    <span className={`badge badge-${reply.authorRole}`}>{getRoleName(reply.authorRole)}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Мобильный автор */}
                    <div className="flex sm:hidden items-center gap-3 mb-3">
                      <img src={reply.authorAvatar} alt={reply.authorName} className="w-9 h-9 rounded-xl avatar object-cover" />
                      <div>
                        <div className="text-sm font-semibold text-white">{reply.authorName}</div>
                        <div className="text-xs text-neutral-500">{formatDate(reply.createdAt)}</div>
                      </div>
                    </div>

                    {/* Метка */}
                    {reply.mark && (
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold mb-3 ${getMarkColor(reply.mark.color)}`}>
                        <img src={`https://api.iconify.design/ph:${reply.mark.icon}.svg?color=currentColor`} alt="" className="w-3.5 h-3.5" />
                        {reply.mark.name}
                      </div>
                    )}

                    <p className="text-neutral-300 whitespace-pre-wrap leading-relaxed">{reply.content}</p>

                    {reply.media.length > 0 && (
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {reply.media.map((m) => (
                          <button key={m.id} onClick={() => setViewedMedia(m)} className="relative aspect-square rounded-xl overflow-hidden glass-light transition-all duration-300 hover:scale-[1.03]">
                            {m.type === 'image' ? (
                              <img src={m.url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <video src={m.url} className="w-full h-full object-cover" />
                            )}
                            <div className="watermark text-[10px]">LostRP</div>
                            {m.type === 'video' && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                                  <img src="https://api.iconify.design/ph:play-fill.svg?color=%23ffffff" alt="" className="w-3 h-3 ml-0.5" />
                                </div>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Footer ответа */}
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div className="hidden sm:block text-xs text-neutral-500">{formatFullDate(reply.createdAt)}</div>
                      <div className="flex items-center gap-1.5">
                        {/* Лайк */}
                        <button
                          onClick={() => toggleReplyLike(channelId, postId, reply.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-200 text-sm hover:scale-105 ${replyIsLiked ? 'bg-red-500/20 text-red-400' : 'text-neutral-500 hover:text-red-400 hover:bg-white/5'}`}
                        >
                          <img src={replyIsLiked ? "https://api.iconify.design/ph:heart-fill.svg?color=%23f87171" : "https://api.iconify.design/ph:heart-bold.svg?color=%23707070"} alt="" className="w-4 h-4" />
                          <span className="font-medium">{reply.likedBy.length}</span>
                        </button>

                        {/* Метки (только для админов) */}
                        {isAdmin && (
                          <div className="relative">
                            <button
                              onClick={(e) => { e.stopPropagation(); setShowMarkMenu(showMarkMenu === reply.id ? null : reply.id); }}
                              className="p-1.5 rounded-lg hover:bg-white/10 transition-all text-neutral-500 hover:text-white"
                              title="Установить метку"
                            >
                              <img src="https://api.iconify.design/ph:tag-bold.svg?color=%23707070" alt="" className="w-4 h-4" />
                            </button>

                            {showMarkMenu === reply.id && (
                              <div
                                className="absolute right-0 bottom-full mb-2 w-48 glass-strong rounded-xl overflow-hidden shadow-2xl animate-scale-in"
                                style={{ zIndex: 9999 }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="p-2">
                                  {settings.replyMarks.map((mark) => (
                                    <button
                                      key={mark.id}
                                      onClick={() => handleSetMark(reply.id, mark)}
                                      className="w-full px-3 py-2.5 text-left text-xs hover:bg-white/10 transition-all flex items-center gap-2 rounded-lg"
                                    >
                                      <img src={`https://api.iconify.design/ph:${mark.icon}.svg?color=${
                                        mark.color === 'green' ? '%2322c55e' :
                                        mark.color === 'red' ? '%23ef4444' :
                                        mark.color === 'yellow' ? '%23eab308' : '%233b82f6'
                                      }`} alt="" className="w-3.5 h-3.5" />
                                      <span className="text-neutral-300">{mark.name}</span>
                                    </button>
                                  ))}
                                  {reply.mark && (
                                    <>
                                      <div className="border-t border-white/10 my-1" />
                                      <button
                                        onClick={() => handleSetMark(reply.id, undefined)}
                                        className="w-full px-3 py-2.5 text-left text-xs text-red-400 hover:bg-red-500/20 transition-all rounded-lg"
                                      >
                                        Убрать метку
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Удалить ответ (свой или для админа) */}
                        {canDeleteReply && (
                          <button
                            onClick={() => {
                              if (confirm('Удалить ответ?')) deleteReply(channelId, postId, reply.id);
                            }}
                            className="p-1.5 rounded-lg hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-all duration-200 hover:scale-105"
                            title={isOwnReply ? 'Удалить свой ответ' : 'Удалить ответ'}
                          >
                            <img src="https://api.iconify.design/ph:trash-bold.svg?color=%23707070" alt="" className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Просмотрщик медиа */}
      {viewedMedia && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)' }}
          onClick={() => setViewedMedia(null)}
        >
          {/* Закрыть */}
          <button
            className="absolute top-5 right-5 p-3 glass rounded-xl hover:bg-white/15 transition-all duration-200 hover:scale-105 z-10"
            onClick={() => setViewedMedia(null)}
          >
            <img src="https://api.iconify.design/ph:x-bold.svg?color=%23ffffff" alt="" className="w-5 h-5" />
          </button>

          {/* Скачать */}
          <button
            className="absolute top-5 right-20 p-3 glass rounded-xl hover:bg-white/15 transition-all duration-200 hover:scale-105 z-10"
            onClick={(e) => { e.stopPropagation(); handleDownload(viewedMedia.url, viewedMedia.type); }}
            title="Скачать"
          >
            <img src="https://api.iconify.design/ph:download-bold.svg?color=%23ffffff" alt="" className="w-5 h-5" />
          </button>

          <div className="relative max-w-5xl max-h-[90vh] w-full" onClick={(e) => e.stopPropagation()}>
            {viewedMedia.type === 'image' ? (
              <div className="relative">
                <img src={viewedMedia.url} alt="" className="max-w-full max-h-[90vh] object-contain rounded-2xl mx-auto block" />
                <div className="watermark">LostRP</div>
              </div>
            ) : (
              <VideoPlayer src={viewedMedia.url} className="w-full max-h-[85vh] rounded-2xl" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
