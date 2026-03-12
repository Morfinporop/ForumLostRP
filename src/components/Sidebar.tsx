import { NavigationState } from '../types/forum';
import { useForumStore } from '../store/forumStore';

interface SidebarProps {
  navigation: NavigationState;
  setNavigation: (nav: NavigationState) => void;
}

export default function Sidebar({ navigation, setNavigation }: SidebarProps) {
  const { categories, stats } = useForumStore();

  const totalPosts = categories.reduce(
    (acc, cat) => acc + cat.channels.reduce((a, ch) => a + ch.posts.length, 0),
    0
  );
  const totalReplies = categories.reduce(
    (acc, cat) =>
      acc + cat.channels.reduce((a, ch) => a + ch.posts.reduce((r, p) => r + p.replies.length, 0), 0),
    0
  );

  return (
    <aside className="w-72 shrink-0 hidden lg:block">
      <div className="sticky top-24 space-y-5">
        {/* Stats */}
        <div className="glass-strong rounded-2xl p-5 gradient-border animate-glow">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:chart-bar-bold.svg?color=%23ffffff" alt="" className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">Статистика</h3>
          </div>
          <div className="space-y-3">
            <StatItem label="Категорий" value={categories.length} />
            <StatItem label="Тем" value={totalPosts} />
            <StatItem label="Ответов" value={totalReplies} />
            <div className="divider my-3" />
            <StatItem label="Участников" value={stats.totalMembers} highlight />
            <StatItem label="Онлайн" value={stats.onlineMembers} online />
          </div>
        </div>

        {/* Quick Navigation */}
        {categories.length > 0 && (
          <div className="glass-strong rounded-2xl p-5 gradient-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl icon-box flex items-center justify-center">
                <img src="https://api.iconify.design/ph:compass-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white">Навигация</h3>
            </div>
            <div className="space-y-2">
              {categories.map((cat) => (
                <div key={cat.id} className="space-y-1">
                  <div className="text-xs font-bold text-neutral-500 uppercase tracking-wider px-3 py-2">
                    {cat.name}
                  </div>
                  {cat.channels.map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() => setNavigation({ page: 'channel', channelId: ch.id })}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                        navigation.channelId === ch.id
                          ? 'bg-white/12 text-white border border-white/15'
                          : 'text-neutral-400 hover:text-white hover:bg-white/6'
                      }`}
                    >
                      <img src="https://api.iconify.design/ph:hash-bold.svg?color=%23707070" alt="" className="w-4 h-4" />
                      {ch.name}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Server Info */}
        <div className="glass-strong rounded-2xl p-5 gradient-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl icon-box flex items-center justify-center">
              <img src="https://api.iconify.design/ph:game-controller-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">О сервере</h3>
          </div>
          <p className="text-sm text-neutral-400 leading-relaxed">
            LostRP — официальный форум сервера Garry's Mod. Здесь вы можете подать жалобу на администрацию, 
            предложить идеи для сервера и обсудить игровые вопросы.
          </p>
          <div className="mt-4 pt-4 border-t border-white/8">
            <div className="flex items-center gap-3 text-sm">
              <img src="https://api.iconify.design/ph:discord-logo-bold.svg?color=%235865F2" alt="" className="w-5 h-5" />
              <span className="text-neutral-500">Discord сервера</span>
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="glass rounded-2xl p-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setNavigation({ page: 'terms' })}
              className="tag hover:bg-white/15 transition-colors cursor-pointer"
            >
              Правила
            </button>
            <button
              onClick={() => setNavigation({ page: 'policy' })}
              className="tag hover:bg-white/15 transition-colors cursor-pointer"
            >
              Политика
            </button>
            <button
              onClick={() => setNavigation({ page: 'about' })}
              className="tag hover:bg-white/15 transition-colors cursor-pointer"
            >
              О проекте
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function StatItem({ 
  label, 
  value, 
  highlight, 
  online 
}: { 
  label: string; 
  value: number; 
  highlight?: boolean;
  online?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-neutral-500 text-sm">{label}</span>
      <span className={`font-bold text-sm flex items-center gap-2 ${
        highlight ? 'text-white' : online ? 'text-green-400' : 'text-neutral-300'
      }`}>
        {online && <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />}
        {value}
      </span>
    </div>
  );
}
