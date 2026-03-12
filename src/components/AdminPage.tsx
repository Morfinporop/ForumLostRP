import { useState, useRef, useCallback } from 'react';
import { NavigationState } from '../types/forum';
import { useForumStore } from '../store/forumStore';

interface AdminPageProps {
  setNavigation: (nav: NavigationState) => void;
}

export default function AdminPage({ setNavigation: _setNavigation }: AdminPageProps) {
  void _setNavigation;
  const { categories, addCategory, deleteCategory, addChannel, deleteChannel } = useForumStore();
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showChannelModal, setShowChannelModal] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '', icon: '' });
  const [channelForm, setChannelForm] = useState({ name: '', description: '' });
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCategoryForm(prev => ({ ...prev, icon: event.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCategoryForm(prev => ({ ...prev, icon: event.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCategory = () => {
    if (!categoryForm.name.trim()) return;
    addCategory({
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim(),
      icon: categoryForm.icon || 'https://api.iconify.design/ph:folder-bold.svg?color=%23ffffff',
    });
    setCategoryForm({ name: '', description: '', icon: '' });
    setShowCategoryModal(false);
  };

  const handleAddChannel = (categoryId: string) => {
    if (!channelForm.name.trim()) return;
    addChannel(categoryId, {
      name: channelForm.name.trim(),
      description: channelForm.description.trim(),
    });
    setChannelForm({ name: '', description: '' });
    setShowChannelModal(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="glass-strong rounded-2xl p-8 gradient-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:gear-six-bold.svg?color=%23ffffff" alt="" className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gradient">Управление форумом</h1>
              <p className="text-neutral-400 mt-1">Создавайте категории и каналы для организации контента</p>
            </div>
          </div>
          <button
            onClick={() => setShowCategoryModal(true)}
            className="btn-primary px-6 py-3 rounded-xl flex items-center gap-3 font-semibold shine"
          >
            <img src="https://api.iconify.design/ph:plus-bold.svg?color=%230a0a0a" alt="" className="w-5 h-5" />
            Создать категорию
          </button>
        </div>
      </div>

      {/* Categories List */}
      {categories.length === 0 ? (
        <div className="glass-strong rounded-2xl p-16 text-center gradient-border">
          <div className="w-24 h-24 rounded-3xl icon-box mx-auto mb-6 flex items-center justify-center">
            <img 
              src="https://api.iconify.design/ph:folder-plus-bold.svg?color=%23505050" 
              alt="" 
              className="w-12 h-12"
            />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Нет категорий</h2>
          <p className="text-neutral-400 mb-8 max-w-md mx-auto">
            Создайте первую категорию для начала работы с форумом. Категории помогают организовать темы по разделам.
          </p>
          <button
            onClick={() => setShowCategoryModal(true)}
            className="btn-primary px-8 py-3 rounded-xl font-semibold shine"
          >
            Создать первую категорию
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {categories.map((category, index) => (
            <div 
              key={category.id} 
              className="glass-strong rounded-2xl overflow-hidden gradient-border category-card animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Category Header */}
              <div className="p-5 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl icon-box-glow flex items-center justify-center overflow-hidden">
                    <img 
                      src={category.icon} 
                      alt="" 
                      className={category.icon.startsWith('data:') ? 'w-full h-full object-cover' : 'w-6 h-6'} 
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">{category.name}</h3>
                    <p className="text-sm text-neutral-500">{category.description || 'Без описания'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="tag">{category.channels.length} каналов</span>
                  <button
                    onClick={() => setShowChannelModal(category.id)}
                    className="btn-secondary px-4 py-2 rounded-xl text-sm flex items-center gap-2 font-medium"
                  >
                    <img src="https://api.iconify.design/ph:plus-bold.svg?color=%23a0a0a0" alt="" className="w-4 h-4" />
                    Канал
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Удалить категорию и все её каналы?')) {
                        deleteCategory(category.id);
                      }
                    }}
                    className="p-2.5 rounded-xl hover:bg-red-500/20 text-red-400 transition-all"
                  >
                    <img src="https://api.iconify.design/ph:trash-bold.svg?color=%23f87171" alt="" className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Channels */}
              {category.channels.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-neutral-500 text-sm">В этой категории пока нет каналов</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {category.channels.map((channel) => (
                    <div key={channel.id} className="p-4 flex items-center justify-between hover:bg-white/3 transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg icon-box flex items-center justify-center">
                          <img src="https://api.iconify.design/ph:hash-bold.svg?color=%23808080" alt="" className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white group-hover:text-white transition-colors">{channel.name}</h4>
                          <p className="text-sm text-neutral-500">{channel.description || 'Без описания'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-neutral-500">{channel.posts.length} тем</span>
                        <button
                          onClick={() => {
                            if (confirm('Удалить канал и все его темы?')) {
                              deleteChannel(category.id, channel.id);
                            }
                          }}
                          className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <img src="https://api.iconify.design/ph:trash-bold.svg?color=%23f87171" alt="" className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 media-viewer-overlay" onClick={() => setShowCategoryModal(false)} />
          <div className="relative glass-strong rounded-2xl w-full max-w-lg p-8 animate-scale-in gradient-border">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl icon-box-glow flex items-center justify-center">
                <img src="https://api.iconify.design/ph:folder-plus-bold.svg?color=%23ffffff" alt="" className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Создать категорию</h2>
                <p className="text-sm text-neutral-500">Заполните информацию о новой категории</p>
              </div>
            </div>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Название</label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Например: Жалобы"
                  className="w-full px-4 py-3.5 rounded-xl input-field text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Описание</label>
                <input
                  type="text"
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Краткое описание категории"
                  className="w-full px-4 py-3.5 rounded-xl input-field text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Иконка</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`drop-zone rounded-xl p-6 cursor-pointer flex flex-col items-center justify-center gap-3 ${dragOver ? 'drag-over' : ''}`}
                >
                  {categoryForm.icon ? (
                    <div className="relative">
                      <img 
                        src={categoryForm.icon} 
                        alt="" 
                        className="w-20 h-20 rounded-xl object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCategoryForm(prev => ({ ...prev, icon: '' }));
                        }}
                        className="absolute -top-2 -right-2 p-1.5 bg-red-500 rounded-full"
                      >
                        <img src="https://api.iconify.design/ph:x-bold.svg?color=%23ffffff" alt="" className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="w-14 h-14 rounded-xl icon-box flex items-center justify-center">
                        <img src="https://api.iconify.design/ph:image-bold.svg?color=%23606060" alt="" className="w-7 h-7" />
                      </div>
                      <div className="text-center">
                        <p className="text-neutral-300 font-medium">Перетащите изображение сюда</p>
                        <p className="text-neutral-500 text-sm mt-1">или нажмите для выбора файла</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button
                onClick={() => setShowCategoryModal(false)}
                className="btn-secondary px-6 py-3 rounded-xl font-medium"
              >
                Отмена
              </button>
              <button
                onClick={handleAddCategory}
                disabled={!categoryForm.name.trim()}
                className="btn-primary px-8 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                Создать
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Channel Modal */}
      {showChannelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 media-viewer-overlay" onClick={() => setShowChannelModal(null)} />
          <div className="relative glass-strong rounded-2xl w-full max-w-lg p-8 animate-scale-in gradient-border">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl icon-box-glow flex items-center justify-center">
                <img src="https://api.iconify.design/ph:hash-bold.svg?color=%23ffffff" alt="" className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Создать канал</h2>
                <p className="text-sm text-neutral-500">Канал для обсуждения определённых тем</p>
              </div>
            </div>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Название</label>
                <input
                  type="text"
                  value={channelForm.name}
                  onChange={(e) => setChannelForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Например: На администратора"
                  className="w-full px-4 py-3.5 rounded-xl input-field text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Описание</label>
                <input
                  type="text"
                  value={channelForm.description}
                  onChange={(e) => setChannelForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Краткое описание канала"
                  className="w-full px-4 py-3.5 rounded-xl input-field text-base"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button
                onClick={() => setShowChannelModal(null)}
                className="btn-secondary px-6 py-3 rounded-xl font-medium"
              >
                Отмена
              </button>
              <button
                onClick={() => handleAddChannel(showChannelModal)}
                disabled={!channelForm.name.trim()}
                className="btn-primary px-8 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                Создать
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
