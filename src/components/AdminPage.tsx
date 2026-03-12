import { useState, useRef, useCallback } from 'react';
import { NavigationState } from '../types/forum';
import { useForumStore } from '../store/forumStore';

interface AdminPageProps {
  setNavigation: (nav: NavigationState) => void;
}

export default function AdminPage({ setNavigation: _setNavigation }: AdminPageProps) {
  void _setNavigation;
  const { 
    categories, 
    addCategory, 
    deleteCategory, 
    addChannel, 
    deleteChannel, 
    togglePinPost, 
    toggleClosePost,
    toggleHidePost,
    toggleLockPost,
    deletePost,
    settings,
    addReplyMark,
    removeReplyMark
  } = useForumStore();
  
  const [activeTab, setActiveTab] = useState<'categories' | 'posts' | 'marks' | 'settings'>('categories');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showChannelModal, setShowChannelModal] = useState<string | null>(null);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '', icon: '' });
  const [channelForm, setChannelForm] = useState({ name: '', description: '' });
  const [markForm, setMarkForm] = useState({ name: '', color: 'green', icon: 'check-circle-bold' });
  const [dragOver, setDragOver] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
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

  const handleAddMark = () => {
    if (!markForm.name.trim()) return;
    addReplyMark({
      name: markForm.name.trim(),
      color: markForm.color,
      icon: markForm.icon,
    });
    setMarkForm({ name: '', color: 'green', icon: 'check-circle-bold' });
    setShowMarkModal(false);
  };

  const toggleCategoryExpand = (categoryId: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  // Получаем все посты
  const allPosts = categories.flatMap(cat => 
    cat.channels.flatMap(ch => 
      ch.posts.map(post => ({ ...post, channelName: ch.name, categoryName: cat.name }))
    )
  );

  const markColors = [
    { id: 'green', name: 'Зелёный', color: '#22c55e' },
    { id: 'red', name: 'Красный', color: '#ef4444' },
    { id: 'yellow', name: 'Жёлтый', color: '#eab308' },
    { id: 'blue', name: 'Синий', color: '#3b82f6' },
  ];

  const markIcons = [
    { id: 'check-circle-bold', name: 'Галочка' },
    { id: 'x-circle-bold', name: 'Крестик' },
    { id: 'clock-bold', name: 'Часы' },
    { id: 'star-bold', name: 'Звезда' },
    { id: 'warning-bold', name: 'Внимание' },
    { id: 'info-bold', name: 'Инфо' },
  ];

  return (
    <div className="space-y-5 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="glass-strong rounded-2xl p-6 sm:p-8 gradient-border transition-transform duration-300 hover:scale-[1.005]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:gear-six-bold.svg?color=%23ffffff" alt="" className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gradient">Панель управления</h1>
              <p className="text-neutral-400 text-sm mt-1">Настройка форума и модерация контента</p>
            </div>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl glass-light w-full sm:w-auto overflow-x-auto">
            <TabButton 
              active={activeTab === 'categories'} 
              onClick={() => setActiveTab('categories')}
              icon="https://api.iconify.design/ph:folders-bold.svg"
            >
              Разделы
            </TabButton>
            <TabButton 
              active={activeTab === 'posts'} 
              onClick={() => setActiveTab('posts')}
              icon="https://api.iconify.design/ph:article-bold.svg"
            >
              Темы
            </TabButton>
            <TabButton 
              active={activeTab === 'marks'} 
              onClick={() => setActiveTab('marks')}
              icon="https://api.iconify.design/ph:tag-bold.svg"
            >
              Метки
            </TabButton>
            <TabButton 
              active={activeTab === 'settings'} 
              onClick={() => setActiveTab('settings')}
              icon="https://api.iconify.design/ph:sliders-bold.svg"
            >
              Настройки
            </TabButton>
          </div>
        </div>
      </div>

      {/* Categories Tab */}
      {activeTab === 'categories' && (
        <>
          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <StatCard 
              icon="https://api.iconify.design/ph:folders-bold.svg?color=%23ffffff"
              label="Категорий"
              value={categories.length}
            />
            <StatCard 
              icon="https://api.iconify.design/ph:hash-bold.svg?color=%23ffffff"
              label="Каналов"
              value={categories.reduce((acc, cat) => acc + cat.channels.length, 0)}
            />
            <StatCard 
              icon="https://api.iconify.design/ph:article-bold.svg?color=%23ffffff"
              label="Тем"
              value={allPosts.length}
            />
            <StatCard 
              icon="https://api.iconify.design/ph:push-pin-bold.svg?color=%23ffffff"
              label="Закреплено"
              value={allPosts.filter(p => p.isPinned).length}
            />
          </div>

          {/* Action Button */}
          <div className="flex justify-end">
            <button
              onClick={() => setShowCategoryModal(true)}
              className="btn-primary px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl flex items-center gap-2 sm:gap-3 font-semibold shine text-sm sm:text-base transition-transform duration-200 hover:scale-105"
            >
              <img src="https://api.iconify.design/ph:plus-bold.svg?color=%230a0a0a" alt="" className="w-4 h-4 sm:w-5 sm:h-5" />
              Создать категорию
            </button>
          </div>

          {/* Categories List */}
          {categories.length === 0 ? (
            <div className="glass-strong rounded-2xl p-10 sm:p-16 text-center gradient-border">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl icon-box mx-auto mb-5 sm:mb-6 flex items-center justify-center">
                <img 
                  src="https://api.iconify.design/ph:folder-plus-bold.svg?color=%23505050" 
                  alt="" 
                  className="w-10 h-10 sm:w-12 sm:h-12"
                />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-3">Нет категорий</h2>
              <p className="text-neutral-400 mb-6 sm:mb-8 max-w-md mx-auto text-sm sm:text-base">
                Создайте первую категорию для начала работы с форумом.
              </p>
              <button
                onClick={() => setShowCategoryModal(true)}
                className="btn-primary px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl font-semibold shine text-sm sm:text-base"
              >
                Создать первую категорию
              </button>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {categories.map((category, index) => (
                <div 
                  key={category.id} 
                  className="glass-strong rounded-2xl overflow-hidden gradient-border category-card animate-fade-in transition-transform duration-300 hover:scale-[1.005]"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Category Header */}
                  <div 
                    className="p-4 sm:p-5 border-b border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/3 transition-all duration-200"
                    onClick={() => toggleCategoryExpand(category.id)}
                  >
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl icon-box-glow flex items-center justify-center overflow-hidden transition-transform duration-200 hover:scale-105">
                        <img 
                          src={category.icon} 
                          alt="" 
                          className={category.icon.startsWith('data:') ? 'w-full h-full object-cover' : 'w-5 h-5 sm:w-6 sm:h-6'} 
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-sm sm:text-lg">{category.name}</h3>
                        <p className="text-xs sm:text-sm text-neutral-500">{category.description || 'Без описания'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <span className="tag text-xs">{category.channels.length} каналов</span>
                      <img 
                        src="https://api.iconify.design/ph:caret-down-bold.svg?color=%23707070" 
                        alt="" 
                        className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 ${expandedCategories.includes(category.id) ? 'rotate-180' : ''}`}
                      />
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {expandedCategories.includes(category.id) && (
                    <div className="animate-fade-in">
                      {/* Actions */}
                      <div className="p-3 sm:p-4 bg-white/2 border-b border-white/5 flex flex-wrap gap-2">
                        <button
                          onClick={() => setShowChannelModal(category.id)}
                          className="btn-secondary px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm flex items-center gap-2 font-medium transition-transform duration-200 hover:scale-105"
                        >
                          <img src="https://api.iconify.design/ph:plus-bold.svg?color=%23a0a0a0" alt="" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          Добавить канал
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Удалить категорию и все её каналы?')) {
                              deleteCategory(category.id);
                            }
                          }}
                          className="px-3 sm:px-4 py-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-all flex items-center gap-2 text-xs sm:text-sm font-medium"
                        >
                          <img src="https://api.iconify.design/ph:trash-bold.svg?color=%23f87171" alt="" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          Удалить категорию
                        </button>
                      </div>

                      {/* Channels */}
                      {category.channels.length === 0 ? (
                        <div className="p-6 sm:p-8 text-center">
                          <p className="text-neutral-500 text-sm">В этой категории пока нет каналов</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-white/5">
                          {category.channels.map((channel) => (
                            <div key={channel.id} className="p-3 sm:p-4 flex items-center justify-between hover:bg-white/3 transition-all group">
                              <div className="flex items-center gap-3 sm:gap-4">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg icon-box flex items-center justify-center">
                                  <img src="https://api.iconify.design/ph:hash-bold.svg?color=%23808080" alt="" className="w-4 h-4 sm:w-5 sm:h-5" />
                                </div>
                                <div>
                                  <h4 className="font-semibold text-white text-sm sm:text-base group-hover:text-white transition-colors">{channel.name}</h4>
                                  <p className="text-xs sm:text-sm text-neutral-500">{channel.description || 'Без описания'}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 sm:gap-4">
                                <span className="text-xs sm:text-sm text-neutral-500">{channel.posts.length} тем</span>
                                <button
                                  onClick={() => {
                                    if (confirm('Удалить канал и все его темы?')) {
                                      deleteChannel(category.id, channel.id);
                                    }
                                  }}
                                  className="p-1.5 sm:p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-all opacity-0 group-hover:opacity-100"
                                >
                                  <img src="https://api.iconify.design/ph:trash-bold.svg?color=%23f87171" alt="" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Posts Tab */}
      {activeTab === 'posts' && (
        <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
          <div className="p-4 sm:p-5 border-b border-white/8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl icon-box flex items-center justify-center">
                <img src="https://api.iconify.design/ph:article-bold.svg?color=%23a0a0a0" alt="" className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="font-bold text-white text-sm sm:text-base">Все темы ({allPosts.length})</h3>
            </div>
          </div>
          
          {allPosts.length === 0 ? (
            <div className="p-10 sm:p-16 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl icon-box mx-auto mb-4 flex items-center justify-center">
                <img src="https://api.iconify.design/ph:article-bold.svg?color=%23404040" alt="" className="w-8 h-8 sm:w-10 sm:h-10" />
              </div>
              <p className="text-neutral-400 text-sm sm:text-base">Пока нет созданных тем</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto">
              {allPosts.map((post) => (
                <div key={post.id} className="p-3 sm:p-4 flex items-center justify-between hover:bg-white/3 transition-all group">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {post.isPinned && (
                        <span className="tag text-[10px] bg-amber-500/20 border-amber-500/30 text-amber-400">Закреп</span>
                      )}
                      {post.isClosed && (
                        <span className="tag text-[10px] bg-red-500/20 border-red-500/30 text-red-400">Закрыто</span>
                      )}
                      {post.isLocked && (
                        <span className="tag text-[10px] bg-orange-500/20 border-orange-500/30 text-orange-400">Без ответов</span>
                      )}
                      {post.isHidden && (
                        <span className="tag text-[10px] bg-purple-500/20 border-purple-500/30 text-purple-400">Скрыто</span>
                      )}
                      <h4 className="font-semibold text-white text-sm truncate">{post.title}</h4>
                    </div>
                    <p className="text-xs text-neutral-500">
                      {post.categoryName} / {post.channelName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2 opacity-0 group-hover:opacity-100 transition-all shrink-0 ml-2">
                    <button
                      onClick={() => togglePinPost(post.channelId, post.id)}
                      className={`p-1.5 sm:p-2 rounded-lg transition-all ${post.isPinned ? 'bg-amber-500/20 text-amber-400' : 'hover:bg-white/10'}`}
                      title={post.isPinned ? 'Открепить' : 'Закрепить'}
                    >
                      <img 
                        src={`https://api.iconify.design/ph:push-pin-bold.svg?color=${post.isPinned ? '%23fbbf24' : '%23707070'}`} 
                        alt="" 
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4" 
                      />
                    </button>
                    <button
                      onClick={() => toggleClosePost(post.channelId, post.id)}
                      className={`p-1.5 sm:p-2 rounded-lg transition-all ${post.isClosed ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10'}`}
                      title={post.isClosed ? 'Открыть' : 'Закрыть'}
                    >
                      <img 
                        src={`https://api.iconify.design/ph:lock-bold.svg?color=${post.isClosed ? '%23f87171' : '%23707070'}`} 
                        alt="" 
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4" 
                      />
                    </button>
                    <button
                      onClick={() => toggleLockPost(post.channelId, post.id)}
                      className={`p-1.5 sm:p-2 rounded-lg transition-all ${post.isLocked ? 'bg-orange-500/20 text-orange-400' : 'hover:bg-white/10'}`}
                      title={post.isLocked ? 'Разрешить ответы' : 'Запретить ответы'}
                    >
                      <img 
                        src={`https://api.iconify.design/ph:lock-simple-bold.svg?color=${post.isLocked ? '%23f97316' : '%23707070'}`} 
                        alt="" 
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4" 
                      />
                    </button>
                    <button
                      onClick={() => toggleHidePost(post.channelId, post.id)}
                      className={`p-1.5 sm:p-2 rounded-lg transition-all ${post.isHidden ? 'bg-purple-500/20 text-purple-400' : 'hover:bg-white/10'}`}
                      title={post.isHidden ? 'Показать' : 'Скрыть'}
                    >
                      <img 
                        src={`https://api.iconify.design/ph:eye${post.isHidden ? '' : '-slash'}-bold.svg?color=${post.isHidden ? '%23a855f7' : '%23707070'}`} 
                        alt="" 
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4" 
                      />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Удалить эту тему?')) {
                          deletePost(post.channelId, post.id);
                        }
                      }}
                      className="p-1.5 sm:p-2 rounded-lg hover:bg-red-500/20 transition-all"
                      title="Удалить"
                    >
                      <img src="https://api.iconify.design/ph:trash-bold.svg?color=%23f87171" alt="" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Marks Tab */}
      {activeTab === 'marks' && (
        <div className="space-y-4 sm:space-y-5">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-white">Метки для ответов</h2>
              <p className="text-sm text-neutral-500">Администраторы могут ставить метки на ответы</p>
            </div>
            <button
              onClick={() => setShowMarkModal(true)}
              className="btn-primary px-4 py-2.5 rounded-xl flex items-center gap-2 font-semibold text-sm transition-transform duration-200 hover:scale-105"
            >
              <img src="https://api.iconify.design/ph:plus-bold.svg?color=%230a0a0a" alt="" className="w-4 h-4" />
              Добавить метку
            </button>
          </div>

          <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
            {settings.replyMarks.length === 0 ? (
              <div className="p-10 text-center">
                <div className="w-16 h-16 rounded-2xl icon-box mx-auto mb-4 flex items-center justify-center">
                  <img src="https://api.iconify.design/ph:tag-bold.svg?color=%23404040" alt="" className="w-8 h-8" />
                </div>
                <p className="text-neutral-400">Нет меток</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {settings.replyMarks.map((mark) => (
                  <div key={mark.id} className="p-4 flex items-center justify-between hover:bg-white/3 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        mark.color === 'green' ? 'bg-green-500/20' :
                        mark.color === 'red' ? 'bg-red-500/20' :
                        mark.color === 'yellow' ? 'bg-yellow-500/20' :
                        'bg-blue-500/20'
                      }`}>
                        <img 
                          src={`https://api.iconify.design/ph:${mark.icon}.svg?color=${
                            mark.color === 'green' ? '%2322c55e' :
                            mark.color === 'red' ? '%23ef4444' :
                            mark.color === 'yellow' ? '%23eab308' :
                            '%233b82f6'
                          }`} 
                          alt="" 
                          className="w-5 h-5" 
                        />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{mark.name}</h4>
                        <p className="text-xs text-neutral-500">Цвет: {
                          mark.color === 'green' ? 'Зелёный' :
                          mark.color === 'red' ? 'Красный' :
                          mark.color === 'yellow' ? 'Жёлтый' : 'Синий'
                        }</p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeReplyMark(mark.id)}
                      className="p-2 rounded-lg hover:bg-red-500/20 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <img src="https://api.iconify.design/ph:trash-bold.svg?color=%23f87171" alt="" className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-4 sm:space-y-5">
          <div className="glass-strong rounded-2xl p-5 sm:p-6 gradient-border">
            <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl icon-box-glow flex items-center justify-center">
                <img src="https://api.iconify.design/ph:info-bold.svg?color=%23ffffff" alt="" className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm sm:text-base">Информация о форуме</h3>
                <p className="text-xs sm:text-sm text-neutral-500">Основные настройки и статус</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <InfoItem label="Версия" value="2.0.26" />
              <InfoItem label="Платформа" value="Garry's Mod" />
              <InfoItem label="Сервер" value="LostRP" />
              <InfoItem label="Статус" value="Активен" highlight />
            </div>
          </div>

          <div className="glass-strong rounded-2xl p-5 sm:p-6 gradient-border">
            <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl icon-box-glow flex items-center justify-center">
                <img src="https://api.iconify.design/ph:database-bold.svg?color=%23ffffff" alt="" className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm sm:text-base">Данные</h3>
                <p className="text-xs sm:text-sm text-neutral-500">Управление данными форума</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={() => {
                  if (confirm('Вы уверены? Это действие нельзя отменить!')) {
                    localStorage.removeItem('lostRP-forum-storage');
                    window.location.reload();
                  }
                }}
                className="w-full p-3 sm:p-4 rounded-xl glass-light hover:bg-red-500/10 transition-all duration-200 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                    <img src="https://api.iconify.design/ph:trash-bold.svg?color=%23f87171" alt="" className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-white text-sm sm:text-base">Сбросить все данные</div>
                    <div className="text-xs sm:text-sm text-neutral-500">Удалить все категории, каналы и темы</div>
                  </div>
                </div>
                <img 
                  src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23707070" 
                  alt="" 
                  className="w-4 h-4 sm:w-5 sm:h-5 opacity-0 group-hover:opacity-100 transition-all duration-200 group-hover:translate-x-1"
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 media-viewer-overlay" onClick={() => setShowCategoryModal(false)} />
          <div className="relative glass-strong rounded-2xl w-full max-w-lg p-6 sm:p-8 animate-scale-in gradient-border my-4">
            <div className="flex items-center gap-3 sm:gap-4 mb-5 sm:mb-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl icon-box-glow flex items-center justify-center">
                <img src="https://api.iconify.design/ph:folder-plus-bold.svg?color=%23ffffff" alt="" className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">Создать категорию</h2>
                <p className="text-xs sm:text-sm text-neutral-500">Заполните информацию о новой категории</p>
              </div>
            </div>
            
            <div className="space-y-4 sm:space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Название</label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Например: Жалобы"
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl input-field text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Описание</label>
                <input
                  type="text"
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Краткое описание категории"
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl input-field text-sm sm:text-base"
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
                  className={`drop-zone rounded-xl p-5 sm:p-6 cursor-pointer flex flex-col items-center justify-center gap-3 transition-all duration-200 ${dragOver ? 'drag-over scale-[1.01]' : ''}`}
                >
                  {categoryForm.icon ? (
                    <div className="relative">
                      <img 
                        src={categoryForm.icon} 
                        alt="" 
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover"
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
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl icon-box flex items-center justify-center">
                        <img src="https://api.iconify.design/ph:image-bold.svg?color=%23606060" alt="" className="w-6 h-6 sm:w-7 sm:h-7" />
                      </div>
                      <div className="text-center">
                        <p className="text-neutral-300 font-medium text-sm sm:text-base">Перетащите изображение сюда</p>
                        <p className="text-neutral-500 text-xs sm:text-sm mt-1">или нажмите для выбора файла</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 sm:mt-8">
              <button
                onClick={() => setShowCategoryModal(false)}
                className="btn-secondary px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium text-sm sm:text-base"
              >
                Отмена
              </button>
              <button
                onClick={handleAddCategory}
                disabled={!categoryForm.name.trim()}
                className="btn-primary px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm sm:text-base"
              >
                Создать
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Channel Modal */}
      {showChannelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 media-viewer-overlay" onClick={() => setShowChannelModal(null)} />
          <div className="relative glass-strong rounded-2xl w-full max-w-lg p-6 sm:p-8 animate-scale-in gradient-border my-4">
            <div className="flex items-center gap-3 sm:gap-4 mb-5 sm:mb-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl icon-box-glow flex items-center justify-center">
                <img src="https://api.iconify.design/ph:hash-bold.svg?color=%23ffffff" alt="" className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">Создать канал</h2>
                <p className="text-xs sm:text-sm text-neutral-500">Канал для обсуждения определённых тем</p>
              </div>
            </div>
            
            <div className="space-y-4 sm:space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Название</label>
                <input
                  type="text"
                  value={channelForm.name}
                  onChange={(e) => setChannelForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Например: На администратора"
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl input-field text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Описание</label>
                <input
                  type="text"
                  value={channelForm.description}
                  onChange={(e) => setChannelForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Краткое описание канала"
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl input-field text-sm sm:text-base"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 sm:mt-8">
              <button
                onClick={() => setShowChannelModal(null)}
                className="btn-secondary px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium text-sm sm:text-base"
              >
                Отмена
              </button>
              <button
                onClick={() => handleAddChannel(showChannelModal)}
                disabled={!channelForm.name.trim()}
                className="btn-primary px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm sm:text-base"
              >
                Создать
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Mark Modal */}
      {showMarkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 media-viewer-overlay" onClick={() => setShowMarkModal(false)} />
          <div className="relative glass-strong rounded-2xl w-full max-w-lg p-6 sm:p-8 animate-scale-in gradient-border my-4">
            <div className="flex items-center gap-3 sm:gap-4 mb-5 sm:mb-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl icon-box-glow flex items-center justify-center">
                <img src="https://api.iconify.design/ph:tag-bold.svg?color=%23ffffff" alt="" className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">Добавить метку</h2>
                <p className="text-xs sm:text-sm text-neutral-500">Создайте новую метку для ответов</p>
              </div>
            </div>
            
            <div className="space-y-4 sm:space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Название</label>
                <input
                  type="text"
                  value={markForm.name}
                  onChange={(e) => setMarkForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Например: Одобрено"
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl input-field text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Цвет</label>
                <div className="flex gap-2">
                  {markColors.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => setMarkForm((prev) => ({ ...prev, color: color.id }))}
                      className={`w-10 h-10 rounded-lg transition-all duration-200 ${
                        markForm.color === color.id ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.color }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Иконка</label>
                <div className="flex gap-2 flex-wrap">
                  {markIcons.map((icon) => (
                    <button
                      key={icon.id}
                      onClick={() => setMarkForm((prev) => ({ ...prev, icon: icon.id }))}
                      className={`w-10 h-10 rounded-lg glass-light flex items-center justify-center transition-all duration-200 ${
                        markForm.icon === icon.id ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
                      }`}
                      title={icon.name}
                    >
                      <img 
                        src={`https://api.iconify.design/ph:${icon.id}.svg?color=%23ffffff`} 
                        alt="" 
                        className="w-5 h-5" 
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Preview */}
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">Предпросмотр</label>
                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                  markForm.color === 'green' ? 'bg-green-500/20 border border-green-500/30 text-green-400' :
                  markForm.color === 'red' ? 'bg-red-500/20 border border-red-500/30 text-red-400' :
                  markForm.color === 'yellow' ? 'bg-yellow-500/20 border border-yellow-500/30 text-yellow-400' :
                  'bg-blue-500/20 border border-blue-500/30 text-blue-400'
                }`}>
                  <img 
                    src={`https://api.iconify.design/ph:${markForm.icon}.svg?color=${
                      markForm.color === 'green' ? '%2322c55e' :
                      markForm.color === 'red' ? '%23ef4444' :
                      markForm.color === 'yellow' ? '%23eab308' :
                      '%233b82f6'
                    }`} 
                    alt="" 
                    className="w-3.5 h-3.5" 
                  />
                  {markForm.name || 'Метка'}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 sm:mt-8">
              <button
                onClick={() => setShowMarkModal(false)}
                className="btn-secondary px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium text-sm sm:text-base"
              >
                Отмена
              </button>
              <button
                onClick={handleAddMark}
                disabled={!markForm.name.trim()}
                className="btn-primary px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm sm:text-base"
              >
                Добавить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({
  children,
  active,
  onClick,
  icon,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  icon: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap ${
        active
          ? 'bg-white/15 text-white'
          : 'text-neutral-500 hover:text-white hover:bg-white/5'
      }`}
    >
      <img 
        src={`${icon}.svg?color=${active ? '%23ffffff' : '%23707070'}`} 
        alt="" 
        className="w-3.5 h-3.5 sm:w-4 sm:h-4" 
      />
      {children}
    </button>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: number;
}) {
  return (
    <div className="glass-strong rounded-xl p-4 sm:p-5 gradient-border transition-all duration-300 hover:scale-105">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg icon-box flex items-center justify-center">
          <img src={icon} alt="" className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div>
          <div className="text-lg sm:text-xl font-bold text-white">{value}</div>
          <div className="text-xs sm:text-sm text-neutral-500">{label}</div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="p-3 sm:p-4 rounded-xl glass-light flex items-center justify-between transition-all duration-200 hover:bg-white/8">
      <span className="text-neutral-400 text-sm">{label}</span>
      <span className={`font-semibold text-sm ${highlight ? 'text-green-400' : 'text-white'}`}>{value}</span>
    </div>
  );
}
