import { useState, useRef, useCallback } from 'react';
import { MediaFile } from '../types/forum';
import { useForumStore } from '../store/forumStore';

interface CreatePostModalProps {
  channelId: string;
  onClose: () => void;
}

export default function CreatePostModal({ channelId, onClose }: CreatePostModalProps) {
  const { addPost, guestId, currentUser } = useForumStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Читаем файлы как Promise, чтобы дождаться всех
  const readFileAsDataURL = (file: File): Promise<{ url: string; type: 'image' | 'video' }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve({
          url: e.target?.result as string,
          type: file.type.startsWith('video') ? 'video' : 'image',
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const processFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const validFiles = Array.from(files).filter(f => f.type.startsWith('image/') || f.type.startsWith('video/'));
    if (validFiles.length === 0) return;

    setIsUploading(true);
    try {
      const results = await Promise.all(validFiles.map(f => readFileAsDataURL(f)));
      setMedia(prev => [
        ...prev,
        ...results.map(r => ({
          id: 'media_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
          type: r.type,
          url: r.url,
        })),
      ]);
    } catch (e) {
      console.error('Ошибка загрузки файла', e);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeMedia = (id: string) => setMedia(prev => prev.filter(m => m.id !== id));

  const handleSubmit = () => {
    if (!title.trim() || !content.trim() || isSubmitting || isUploading) return;
    setIsSubmitting(true);

    addPost(channelId, {
      title: title.trim(),
      content: content.trim(),
      authorId: currentUser?.id || guestId,
      authorName: currentUser?.username || 'Гость',
      authorAvatar: currentUser?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=Guest&backgroundColor=1a1a1a`,
      authorRole: currentUser?.role || 'guest',
      media,
    });

    setIsSubmitting(false);
    onClose();
  };

  const canSubmit = title.trim() && content.trim() && !isSubmitting && !isUploading;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 media-viewer-overlay" onClick={onClose} />

      <div className="relative glass-strong rounded-2xl w-full max-w-2xl my-8 overflow-hidden animate-scale-in gradient-border">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:pencil-simple-bold.svg?color=%23ffffff" alt="" className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Создать тему</h2>
              <p className="text-xs text-neutral-500">
                {currentUser ? `От имени ${currentUser.username}` : 'Опишите вашу проблему или идею'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2.5 rounded-xl hover:bg-white/10 transition-all duration-200 hover:scale-105">
            <img src="https://api.iconify.design/ph:x-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          <div>
            <label className="block text-sm font-semibold text-neutral-300 mb-2">Заголовок темы</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Введите заголовок темы..."
              className="w-full px-4 py-3 rounded-xl input-field text-sm"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-300 mb-2">Содержание</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Опишите вашу тему подробнее..."
              rows={5}
              className="w-full px-4 py-3 rounded-xl input-field resize-none text-sm"
            />
          </div>

          {/* Upload */}
          <div>
            <label className="block text-sm font-semibold text-neutral-300 mb-2">Медиафайлы (необязательно)</label>
            <input ref={fileInputRef} type="file" accept="image/*,video/*" multiple onChange={handleFileChange} className="hidden" />
            <div
              onClick={() => !isUploading && fileInputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`drop-zone rounded-xl p-6 cursor-pointer flex flex-col items-center justify-center gap-3 transition-all duration-200 ${dragOver ? 'drag-over scale-[1.01]' : ''} ${isUploading ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              {isUploading ? (
                <>
                  <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <p className="text-neutral-400 text-sm">Загрузка файлов...</p>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-xl icon-box flex items-center justify-center">
                    <img src="https://api.iconify.design/ph:upload-bold.svg?color=%23606060" alt="" className="w-6 h-6" />
                  </div>
                  <div className="text-center">
                    <p className="text-neutral-300 font-medium text-sm">Перетащите файлы сюда</p>
                    <p className="text-neutral-500 text-xs mt-1">или нажмите для выбора (фото, видео)</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Preview */}
          {media.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {media.map(m => (
                <div key={m.id} className="relative aspect-square rounded-xl overflow-hidden glass-light group">
                  {m.type === 'image' ? (
                    <img src={m.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <video src={m.url} className="w-full h-full object-cover" muted />
                  )}
                  <div className="watermark text-[10px]">LostRP</div>
                  <button
                    type="button"
                    onClick={() => removeMedia(m.id)}
                    className="absolute top-2 right-2 p-1.5 bg-black/70 rounded-lg hover:bg-black/90 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <img src="https://api.iconify.design/ph:x-bold.svg?color=%23ffffff" alt="" className="w-3 h-3" />
                  </button>
                  <div className="absolute bottom-2 left-2">
                    <span className="tag text-[10px]">{m.type === 'video' ? 'Видео' : 'Фото'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 sm:p-6 border-t border-white/8 flex items-center justify-between gap-4">
          <p className="text-xs text-neutral-500 hidden sm:block">Файлы помечаются водяным знаком LostRP</p>
          <div className="flex gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none btn-secondary px-5 py-2.5 rounded-xl font-medium text-sm transition-transform duration-200 hover:scale-105"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex-1 sm:flex-none btn-primary px-6 py-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2 text-sm transition-transform duration-200 hover:scale-105"
            >
              {isSubmitting ? (
                <><div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />Создание...</>
              ) : (
                <><img src="https://api.iconify.design/ph:paper-plane-tilt-bold.svg?color=%230a0a0a" alt="" className="w-4 h-4" />Опубликовать</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
