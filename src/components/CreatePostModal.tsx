import { useState, useRef, useCallback } from 'react';
import { MediaFile } from '../types/forum';
import { useForumStore } from '../store/forumStore';

interface CreatePostModalProps {
  channelId: string;
  onClose: () => void;
}

export default function CreatePostModal({ channelId, onClose }: CreatePostModalProps) {
  const { addPost, guestId } = useForumStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback((files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        const type = file.type.startsWith('video') ? 'video' : 'image';
        setMedia((prev) => [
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const removeMedia = (id: string) => {
    setMedia((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setIsSubmitting(true);

    addPost(channelId, {
      title: title.trim(),
      content: content.trim(),
      authorId: guestId,
      authorName: 'Гость',
      authorAvatar: `https://api.dicebear.com/7.x/initials/svg?seed=Guest&backgroundColor=1a1a1a`,
      authorRole: 'guest',
      media,
    });

    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 media-viewer-overlay" onClick={onClose} />
      
      <div className="relative glass-strong rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-scale-in gradient-border">
        {/* Header */}
        <div className="p-6 border-b border-white/8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:pencil-simple-bold.svg?color=%23ffffff" alt="" className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Создать тему</h2>
              <p className="text-sm text-neutral-500">Опишите вашу проблему или идею</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-3 rounded-xl hover:bg-white/10 transition-colors"
          >
            <img src="https://api.iconify.design/ph:x-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[calc(90vh-180px)]">
          <div>
            <label className="block text-sm font-semibold text-neutral-300 mb-2">
              Заголовок темы
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Введите заголовок темы..."
              className="w-full px-4 py-3.5 rounded-xl input-field text-base"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-300 mb-2">
              Содержание
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Опишите вашу тему подробнее..."
              rows={6}
              className="w-full px-4 py-3.5 rounded-xl input-field resize-none text-base"
              required
            />
          </div>

          {/* Media Upload */}
          <div>
            <label className="block text-sm font-semibold text-neutral-300 mb-2">
              Медиафайлы
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`drop-zone rounded-xl p-8 cursor-pointer flex flex-col items-center justify-center gap-3 ${dragOver ? 'drag-over' : ''}`}
            >
              <div className="w-14 h-14 rounded-xl icon-box flex items-center justify-center">
                <img src="https://api.iconify.design/ph:upload-bold.svg?color=%23606060" alt="" className="w-7 h-7" />
              </div>
              <div className="text-center">
                <p className="text-neutral-300 font-medium">Перетащите файлы сюда</p>
                <p className="text-neutral-500 text-sm mt-1">или нажмите для выбора (фото, видео)</p>
              </div>
            </div>
          </div>

          {/* Media Preview */}
          {media.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {media.map((m) => (
                <div key={m.id} className="relative aspect-square rounded-xl overflow-hidden glass-light">
                  {m.type === 'image' ? (
                    <img src={m.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <video src={m.url} className="w-full h-full object-cover" />
                  )}
                  <div className="watermark">LostRP</div>
                  <button
                    type="button"
                    onClick={() => removeMedia(m.id)}
                    className="absolute top-2 right-2 p-2 bg-black/60 rounded-lg hover:bg-black/80 transition-colors backdrop-blur-sm"
                  >
                    <img src="https://api.iconify.design/ph:x-bold.svg?color=%23ffffff" alt="" className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-2 left-2">
                    <span className="tag text-xs">
                      {m.type === 'video' ? 'Видео' : 'Фото'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-white/8 flex items-center justify-between">
          <p className="text-sm text-neutral-500">
            Все файлы будут помечены водяным знаком
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-6 py-3 rounded-xl font-medium"
            >
              Отмена
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !title.trim() || !content.trim()}
              className="btn-primary px-8 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  Создание...
                </>
              ) : (
                <>
                  <img src="https://api.iconify.design/ph:paper-plane-tilt-bold.svg?color=%230a0a0a" alt="" className="w-4 h-4" />
                  Опубликовать
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
