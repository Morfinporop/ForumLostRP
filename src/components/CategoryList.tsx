import { NavigationState } from '../types/forum';
import { useForumStore } from '../store/forumStore';

interface CategoryListProps {
  setNavigation: (nav: NavigationState) => void;
}

export default function CategoryList({ setNavigation }: CategoryListProps) {
  const { categories } = useForumStore();

  if (categories.length === 0) {
    return (
      <div className="glass-strong rounded-2xl p-16 text-center gradient-border animate-fade-in">
        <div className="w-24 h-24 rounded-3xl icon-box mx-auto mb-6 flex items-center justify-center">
          <img 
            src="https://api.iconify.design/ph:chat-centered-text-bold.svg?color=%23404040" 
            alt="" 
            className="w-12 h-12"
          />
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">Добро пожаловать на форум</h2>
        <p className="text-neutral-400 mb-8 max-w-lg mx-auto leading-relaxed">
          Форум пока пуст. Администратор должен создать категории и каналы в разделе «Управление» 
          для начала работы.
        </p>
        <button
          onClick={() => setNavigation({ page: 'admin' })}
          className="btn-primary px-8 py-3 rounded-xl font-semibold shine"
        >
          Перейти в управление
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="glass-strong rounded-2xl p-8 gradient-border glow">
        <div className="flex items-start gap-6">
          <div className="w-16 h-16 rounded-2xl icon-box-glow flex items-center justify-center shrink-0">
            <img src="https://api.iconify.design/ph:megaphone-bold.svg?color=%23ffffff" alt="" className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gradient mb-2">Добро пожаловать на LostRP</h1>
            <p className="text-neutral-400 leading-relaxed">
              Официальный форум сервера Garry's Mod. Выберите категорию ниже, чтобы начать.
              Здесь вы можете оставить жалобу, предложить идею или задать вопрос.
            </p>
          </div>
        </div>
      </div>

      {/* Categories */}
      {categories.map((category, index) => (
        <div 
          key={category.id} 
          className="glass-strong rounded-2xl overflow-hidden gradient-border category-card animate-slide-up"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          {/* Category Header */}
          <div className="p-5 border-b border-white/5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl icon-box-glow flex items-center justify-center overflow-hidden">
              <img 
                src={category.icon} 
                alt="" 
                className={category.icon.startsWith('data:') ? 'w-full h-full object-cover' : 'w-6 h-6'}
              />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-white">{category.name}</h2>
              <p className="text-sm text-neutral-500">{category.description || 'Без описания'}</p>
            </div>
            <span className="tag">{category.channels.length} каналов</span>
          </div>

          {/* Channels */}
          {category.channels.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-neutral-500">В этой категории пока нет каналов</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {category.channels.map((channel) => {
                const lastPost = channel.posts[channel.posts.length - 1];
                const totalReplies = channel.posts.reduce((acc, p) => acc + p.replies.length, 0);
                
                return (
                  <button
                    key={channel.id}
                    onClick={() => setNavigation({ page: 'channel', channelId: channel.id })}
                    className="w-full p-5 flex items-center gap-5 hover:bg-white/4 transition-all group text-left"
                  >
                    <div className="w-11 h-11 rounded-xl icon-box flex items-center justify-center shrink-0 group-hover:bg-white/12 transition-colors">
                      <img src="https://api.iconify.design/ph:hash-bold.svg?color=%23707070" alt="" className="w-5 h-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white group-hover:text-white transition-colors">
                        {channel.name}
                      </h3>
                      <p className="text-sm text-neutral-500 truncate">
                        {channel.description || 'Без описания'}
                      </p>
                    </div>

                    <div className="hidden sm:flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <div className="font-bold text-white">{channel.posts.length}</div>
                        <div className="text-neutral-500 text-xs">тем</div>
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-white">{totalReplies}</div>
                        <div className="text-neutral-500 text-xs">ответов</div>
                      </div>
                    </div>

                    {lastPost && (
                      <div className="hidden md:block w-48 text-right">
                        <p className="text-sm text-neutral-400 truncate">{lastPost.title}</p>
                        <p className="text-xs text-neutral-600">
                          {new Date(lastPost.createdAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                    )}

                    <div className="shrink-0">
                      <img 
                        src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" 
                        alt="" 
                        className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
