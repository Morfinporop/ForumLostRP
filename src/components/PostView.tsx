import { useState, useEffect, useRef, useCallback } from 'react';
import { NavigationState, MediaFile } from '../types/forum';
import { useForumStore, formatDate, formatFullDate } from '../store/forumStore';

interface PostViewProps {
  channelId: string;
  postId: string;
  setNavigation: (nav: NavigationState) => void;
}

export default function PostView({ channelId, postId, setNavigation }: PostViewProps) {
  const { 
    getPost, 
    getChannel, 
    getCategoryByChannelId, 
    addReply, 
    togglePostLike, 
    toggleReplyLike,
    addPostView,
    guestId 
  } = useForumStore();
  
  const [replyContent, setReplyContent] = useState('');
  const [replyMedia, setReplyMedia] = useState<MediaFile[]>([]);
  const [viewedMedia, setViewedMedia] = useState<MediaFile | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const post = getPost(channelId, postId);
  const channel = getChannel(channelId);
  const category = getCategoryByChannelId(channelId);

  useEffect(() => {
    if (post) {
      addPostView(channelId, postId);
    }
  }, [channelId, postId, addPostView, post]);

  const processFiles = useCallback((files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        const type = file.type.startsWith('video') ? 'video' : 'image';
        setReplyMedia((prev) => [
          ...prev,
          { id: 'media_' + Date.now() + Math.random(), type, url },
        ]);
      };
      reader.readAsDataURL(file);
    });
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
        <button
          onClick={() => setNavigation({ page: 'home' })}
          className="btn-secondary px-6 py-2.5 rounded-xl font-medium"
        >
          На главную
        </button>
      </div>
    );
  }

  const isLiked = post.likedBy.includes(guestId);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const handleReply = () => {
    if (!replyContent.trim() || post.isClosed) return;

    addReply(channelId, postId, {
      content: replyContent.trim(),
      authorId: guestId,
      authorName: 'Гость',
      authorAvatar: `https://api.dicebear.com/7.x/initials/svg?seed=Guest&backgroundColor=1a1a1a`,
      authorRole: 'guest',
      media: replyMedia,
    });

    setReplyContent('');
    setReplyMedia([]);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm flex-wrap">
        <button
          onClick={() => setNavigation({ page: 'home' })}
          className="text-neutral-500 hover:text-white transition-colors font-medium"
        >
          Главная
        </button>
        <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-4 h-4" />
        {category && (
          <>
            <span className="text-neutral-500">{category.name}</span>
            <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-4 h-4" />
          </>
        )}
        <button
          onClick={() => setNavigation({ page: 'channel', channelId })}
          className="text-neutral-500 hover:text-white transition-colors font-medium"
        >
          {channel.name}
        </button>
        <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-4 h-4" />
        <span className="text-white truncate max-w-xs font-medium">{post.title}</span>
      </div>

      {/* Post */}
      <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
        {/* Post Header */}
        <div className="p-5 border-b border-white/8">
          <div className="flex items-center gap-3 mb-3">
            {post.isPinned && (
              <span className="tag text-xs flex items-center gap-1.5 bg-amber-500/20 border-amber-500/30 text-amber-400">
                <img src="https://api.iconify.design/ph:push-pin-bold.svg?color=%23fbbf24" alt="" className="w-3.5 h-3.5" />
                Закреплено
              </span>
            )}
            {post.isClosed && (
              <span className="tag text-xs flex items-center gap-1.5 bg-red-500/20 border-red-500/30 text-red-400">
                <img src="https://api.iconify.design/ph:lock-bold.svg?color=%23f87171" alt="" className="w-3.5 h-3.5" />
                Закрыто
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gradient">{post.title}</h1>
        </div>

        {/* Post Content */}
        <div className="p-5 flex gap-5">
          {/* Author */}
          <div className="hidden sm:block shrink-0 w-36 text-center">
            <img
              src={post.authorAvatar}
              alt={post.authorName}
              className="w-20 h-20 rounded-2xl mx-auto mb-3 avatar"
            />
            <div className="text-sm font-semibold text-white mb-1">{post.authorName}</div>
            <span className={`badge badge-${post.authorRole}`}>{post.authorRole}</span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex sm:hidden items-center gap-4 mb-4">
              <img
                src={post.authorAvatar}
                alt={post.authorName}
                className="w-12 h-12 rounded-xl avatar"
              />
              <div>
                <div className="text-sm font-semibold text-white">{post.authorName}</div>
                <div className="text-xs text-neutral-500">{formatDate(post.createdAt)}</div>
              </div>
            </div>

            <p className="text-neutral-300 whitespace-pre-wrap leading-relaxed">{post.content}</p>

            {/* Media */}
            {post.media.length > 0 && (
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {post.media.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setViewedMedia(m)}
                    className="relative aspect-square rounded-xl overflow-hidden hover:opacity-90 transition-opacity glass-light"
                  >
                    {m.type === 'image' ? (
                      <img src={m.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <video src={m.url} className="w-full h-full object-cover" />
                    )}
                    <div className="watermark">LostRP</div>
                    {m.type === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <img src="https://api.iconify.design/ph:play-fill.svg?color=%23ffffff" alt="" className="w-6 h-6 ml-1" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Post Footer */}
            <div className="mt-5 pt-5 border-t border-white/8 flex items-center justify-between">
              <div className="hidden sm:block text-xs text-neutral-500">
                {formatFullDate(post.createdAt)}
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => togglePostLike(channelId, postId)}
                  className={`like-btn flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                    isLiked 
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                      : 'btn-secondary'
                  }`}
                >
                  <img 
                    src={isLiked 
                      ? "https://api.iconify.design/ph:heart-fill.svg?color=%23f87171" 
                      : "https://api.iconify.design/ph:heart-bold.svg?color=%23a0a0a0"
                    } 
                    alt="" 
                    className="w-4 h-4" 
                  />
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

      {/* Replies */}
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
              const replyIsLiked = reply.likedBy.includes(guestId);
              return (
                <div 
                  key={reply.id} 
                  className="p-5 flex gap-5 animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="hidden sm:block shrink-0 w-36 text-center">
                    <img
                      src={reply.authorAvatar}
                      alt={reply.authorName}
                      className="w-14 h-14 rounded-xl mx-auto mb-2 avatar"
                    />
                    <div className="text-sm font-semibold text-white mb-1">{reply.authorName}</div>
                    <span className={`badge badge-${reply.authorRole}`}>{reply.authorRole}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex sm:hidden items-center gap-3 mb-3">
                      <img
                        src={reply.authorAvatar}
                        alt={reply.authorName}
                        className="w-10 h-10 rounded-xl avatar"
                      />
                      <div>
                        <div className="text-sm font-semibold text-white">{reply.authorName}</div>
                        <div className="text-xs text-neutral-500">{formatDate(reply.createdAt)}</div>
                      </div>
                    </div>
                    <p className="text-neutral-300 whitespace-pre-wrap leading-relaxed">{reply.content}</p>
                    
                    {reply.media.length > 0 && (
                      <div className="mt-4 grid grid-cols-3 gap-2">
                        {reply.media.map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setViewedMedia(m)}
                            className="relative aspect-square rounded-xl overflow-hidden hover:opacity-90 transition-opacity glass-light"
                          >
                            {m.type === 'image' ? (
                              <img src={m.url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <video src={m.url} className="w-full h-full object-cover" />
                            )}
                            <div className="watermark">LostRP</div>
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between">
                      <div className="hidden sm:block text-xs text-neutral-500">
                        {formatFullDate(reply.createdAt)}
                      </div>
                      <button
                        onClick={() => toggleReplyLike(channelId, postId, reply.id)}
                        className={`like-btn flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-sm ${
                          replyIsLiked 
                            ? 'bg-red-500/20 text-red-400' 
                            : 'text-neutral-500 hover:text-red-400 hover:bg-white/5'
                        }`}
                      >
                        <img 
                          src={replyIsLiked 
                            ? "https://api.iconify.design/ph:heart-fill.svg?color=%23f87171" 
                            : "https://api.iconify.design/ph:heart-bold.svg?color=%23707070"
                          } 
                          alt="" 
                          className="w-4 h-4" 
                        />
                        <span className="font-medium">{reply.likedBy.length}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reply Form */}
      {!post.isClosed ? (
        <div className="glass-strong rounded-2xl p-6 gradient-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:pencil-simple-bold.svg?color=%23ffffff" alt="" className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">Написать ответ</h3>
          </div>
          
          <textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Ваш ответ..."
            rows={4}
            className="w-full px-4 py-3.5 rounded-xl input-field resize-none mb-4 text-base"
          />
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Drop Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`drop-zone rounded-xl p-4 cursor-pointer flex items-center justify-center gap-3 mb-4 ${dragOver ? 'drag-over' : ''}`}
          >
            <img src="https://api.iconify.design/ph:image-bold.svg?color=%23606060" alt="" className="w-5 h-5" />
            <span className="text-neutral-400 text-sm">Перетащите файлы или нажмите для выбора</span>
          </div>
          
          {replyMedia.length > 0 && (
            <div className="grid grid-cols-4 gap-2 mb-4">
              {replyMedia.map((m) => (
                <div key={m.id} className="relative aspect-square rounded-xl overflow-hidden glass-light">
                  {m.type === 'image' ? (
                    <img src={m.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <video src={m.url} className="w-full h-full object-cover" />
                  )}
                  <button
                    onClick={() => setReplyMedia((prev) => prev.filter((item) => item.id !== m.id))}
                    className="absolute top-1.5 right-1.5 p-1.5 bg-black/60 rounded-lg backdrop-blur-sm hover:bg-black/80"
                  >
                    <img src="https://api.iconify.design/ph:x-bold.svg?color=%23ffffff" alt="" className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-end">
            <button
              onClick={handleReply}
              disabled={!replyContent.trim()}
              className="btn-primary px-6 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center gap-2"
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
          <p className="text-neutral-400">Эта тема закрыта для ответов</p>
        </div>
      )}

      {/* Media Viewer */}
      {viewedMedia && (
        <div
          className="fixed inset-0 z-50 media-viewer-overlay flex items-center justify-center p-4"
          onClick={() => setViewedMedia(null)}
        >
          <button
            className="absolute top-6 right-6 p-3 glass rounded-xl hover:bg-white/10 transition-colors"
            onClick={() => setViewedMedia(null)}
          >
            <img src="https://api.iconify.design/ph:x-bold.svg?color=%23ffffff" alt="" className="w-6 h-6" />
          </button>
          <div className="relative max-w-5xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            {viewedMedia.type === 'image' ? (
              <img
                src={viewedMedia.url}
                alt=""
                className="max-w-full max-h-[90vh] object-contain rounded-2xl"
              />
            ) : (
              <video
                src={viewedMedia.url}
                controls
                autoPlay
                className="max-w-full max-h-[90vh] rounded-2xl"
              />
            )}
            <div className="watermark text-sm">LostRP</div>
          </div>
        </div>
      )}
    </div>
  );
}
