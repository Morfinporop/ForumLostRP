import { useState, useRef, useEffect } from 'react';
import { NavigationState } from '../types/forum';
import { useForumStore, formatDate } from '../store/forumStore';

interface ProfilePageProps {
  setNavigation: (nav: NavigationState) => void;
}

const STEAM_ICON = 'https://upload.wikimedia.org/wikipedia/commons/8/83/Steam_icon_logo.svg';

function loginViaSteam() {
  const returnUrl = encodeURIComponent(window.location.href);
  const steamOpenIdUrl =
    'https://steamcommunity.com/openid/login' +
    '?openid.ns=' + encodeURIComponent('http://specs.openid.net/auth/2.0') +
    '&openid.mode=checkid_setup' +
    '&openid.return_to=' + returnUrl +
    '&openid.realm=' + encodeURIComponent(window.location.origin) +
    '&openid.identity=' + encodeURIComponent('http://specs.openid.net/auth/2.0/identifier_select') +
    '&openid.claimed_id=' + encodeURIComponent('http://specs.openid.net/auth/2.0/identifier_select');
  window.location.href = steamOpenIdUrl;
}

function getSteamIdFromUrl(): string | null {
  const params = new URLSearchParams(window.location.search);
  const identity = params.get('openid.claimed_id');
  if (identity) {
    const match = identity.match(/\/id\/(\d+)/);
    if (match) return match[1];
  }
  return null;
}

export default function ProfilePage({ setNavigation }: ProfilePageProps) {
  const { currentUser, loginWithSteam, logout, categories, updateProfile } = useForumStore();

  // Редактирование — ОТДЕЛЬНЫЕ состояния, не зависящие от currentUser напрямую
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Читаем Steam ID из URL при редиректе
  useEffect(() => {
    const steamId = getSteamIdFromUrl();
    if (steamId && !currentUser) {
      loginWithSteam(steamId);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Статистика
  const totalPosts = categories.reduce((acc, cat) =>
    acc + cat.channels.reduce((chAcc, ch) =>
      chAcc + ch.posts.filter(p => p.authorId === currentUser?.id).length, 0), 0);

  const totalReplies = categories.reduce((acc, cat) =>
    acc + cat.channels.reduce((chAcc, ch) =>
      chAcc + ch.posts.reduce((pAcc, p) =>
        pAcc + p.replies.filter(r => r.authorId === currentUser?.id).length, 0), 0), 0);

  const totalLikes = categories.reduce((acc, cat) =>
    acc + cat.channels.reduce((chAcc, ch) =>
      chAcc + ch.posts.filter(p => p.authorId === currentUser?.id)
        .reduce((pAcc, p) => pAcc + p.likedBy.length, 0), 0), 0);

  const recentActivity = categories.flatMap(cat =>
    cat.channels.flatMap(ch =>
      ch.posts.filter(p => p.authorId === currentUser?.id).map(p => ({
        title: p.title, channelId: ch.id, postId: p.id, createdAt: p.createdAt,
      }))
    )
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  // Начать редактирование — копируем текущие значения в state
  const handleStartEdit = () => {
    if (!currentUser) return;
    setEditName(currentUser.username);
    setEditBio(currentUser.bio || '');
    setIsEditing(true);
  };

  // Сохранить — обновляем store и ЗАКРЫВАЕМ форму
  const handleSave = () => {
    if (!editName.trim()) return;
    updateProfile({ username: editName.trim(), bio: editBio.trim() });
    setIsEditing(false);
  };

  // Отмена — просто закрываем, не сохраняем
  const handleCancel = () => {
    setIsEditing(false);
  };

  // Загрузка файла (аватар или баннер)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'avatar' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      updateProfile({ [field]: ev.target?.result as string });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'owner': return 'Владелец';
      case 'admin': return 'Администратор';
      case 'moderator': return 'Модератор';
      case 'user': return 'Игрок';
      default: return 'Гость';
    }
  };

  // =================== НЕ АВТОРИЗОВАН ===================
  if (!currentUser) {
    return (
      <div className="space-y-5 animate-fade-in">
        <div className="glass-strong rounded-2xl p-6 sm:p-8 gradient-border">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:user-bold.svg?color=%23ffffff" alt="" className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gradient mb-1">Профиль</h1>
              <p className="text-neutral-400 text-sm">Управление аккаунтом LostRP</p>
            </div>
          </div>
        </div>

        <div className="glass-strong rounded-2xl p-6 sm:p-8 gradient-border">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-20 h-20 rounded-2xl bg-neutral-800 flex items-center justify-center shrink-0">
              <img src="https://api.iconify.design/ph:user-bold.svg?color=%23505050" alt="" className="w-10 h-10" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-xl font-bold text-white">Гость</h2>
                <span className="badge badge-guest">Guest</span>
              </div>
              <p className="text-neutral-400 mb-6 text-sm">
                Войдите через Steam для полного доступа к форуму. Ваш SteamID используется для авторизации.
              </p>
              <button
                onClick={loginViaSteam}
                className="btn-primary px-6 py-3 rounded-xl font-semibold flex items-center gap-3 transition-all duration-200 hover:scale-105 shine"
              >
                <img src={STEAM_ICON} alt="" className="w-6 h-6" />
                Войти через Steam
              </button>
              <p className="text-xs text-neutral-600 mt-3">Официальный Steam OpenID. Пароль не передаётся.</p>
            </div>
          </div>
        </div>

        <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
          <div className="p-4 sm:p-5 border-b border-white/8">
            <h3 className="font-bold text-white text-sm">После авторизации будет доступно</h3>
          </div>
          <div className="p-4 sm:p-5 space-y-2">
            {[
              { icon: 'article-bold', title: 'Создание тем', desc: 'Жалобы на администрацию, идеи, обсуждения' },
              { icon: 'chat-circle-bold', title: 'Ответы', desc: 'Участие в обсуждениях' },
              { icon: 'bell-bold', title: 'Уведомления', desc: 'Оповещения об ответах на ваши темы' },
              { icon: 'chart-line-up-bold', title: 'Статистика', desc: 'Активность и репутация' },
            ].map(f => (
              <div key={f.title} className="flex items-center gap-4 p-3 rounded-xl glass-light hover:bg-white/8 transition-all duration-200 hover:scale-[1.01]">
                <div className="w-9 h-9 rounded-xl icon-box flex items-center justify-center shrink-0">
                  <img src={`https://api.iconify.design/ph:${f.icon}.svg?color=%23707070`} alt="" className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-white text-sm">{f.title}</div>
                  <div className="text-xs text-neutral-500">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =================== АВТОРИЗОВАН ===================
  return (
    <div className="space-y-5 animate-fade-in">
      {/* Профиль */}
      <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
        {/* Баннер */}
        <div className="h-36 sm:h-44 relative group">
          {currentUser.banner && currentUser.banner.startsWith('data:video') ? (
            <video src={currentUser.banner} autoPlay loop muted playsInline className="w-full h-full object-cover" />
          ) : (
            <img
              src={currentUser.banner || 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=1200&h=400&fit=crop'}
              alt=""
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
          <input ref={bannerInputRef} type="file" accept="image/*,image/gif,video/*" onChange={(e) => handleFileUpload(e, 'banner')} className="hidden" />
          <button
            type="button"
            onClick={() => bannerInputRef.current?.click()}
            className="absolute top-3 right-3 p-2.5 rounded-xl glass opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-105 flex items-center gap-2"
          >
            <img src="https://api.iconify.design/ph:camera-bold.svg?color=%23ffffff" alt="" className="w-4 h-4" />
            <span className="text-xs text-white font-medium">Изменить фон</span>
          </button>
        </div>

        {/* Информация */}
        <div className="p-5 sm:p-6 -mt-14 sm:-mt-16 relative">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            {/* Аватар */}
            <div className="relative group shrink-0">
              {currentUser.avatar && currentUser.avatar.startsWith('data:video') ? (
                <video src={currentUser.avatar} autoPlay loop muted playsInline className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-4 border-[#0a0a0a] avatar" />
              ) : (
                <img src={currentUser.avatar} alt="" className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-4 border-[#0a0a0a] avatar transition-transform duration-300 group-hover:scale-105" />
              )}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-[#0a0a0a]" />
              <input ref={avatarInputRef} type="file" accept="image/*,image/gif,video/*" onChange={(e) => handleFileUpload(e, 'avatar')} className="hidden" />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute inset-0 rounded-2xl bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
              >
                <img src="https://api.iconify.design/ph:camera-bold.svg?color=%23ffffff" alt="" className="w-6 h-6" />
              </button>
            </div>

            {/* Текст */}
            <div className="flex-1 pt-2 sm:pt-10 min-w-0">
              {isEditing ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Имя пользователя"
                    className="text-xl sm:text-2xl font-bold bg-transparent border-b-2 border-white/30 focus:border-white outline-none text-white transition-colors w-full pb-1"
                    autoFocus
                  />
                  <textarea
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Расскажите о себе..."
                    className="w-full p-3 rounded-xl input-field text-sm resize-none"
                    rows={2}
                  />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-bold text-white">{currentUser.username}</h1>
                    <span className={`badge badge-${currentUser.role}`}>{getRoleName(currentUser.role)}</span>
                  </div>
                  <p className="text-neutral-400 text-sm mb-2">{currentUser.bio || 'Нет описания'}</p>
                </>
              )}

              <div className="flex items-center gap-4 text-xs text-neutral-600 flex-wrap mt-1">
                <span>SteamID: {currentUser.steamId}</span>
                <span>На форуме с {new Date(currentUser.joinedAt).toLocaleDateString('ru-RU')}</span>
                {currentUser.profileUrl && (
                  <a href={currentUser.profileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-white transition-colors">
                    <img src={STEAM_ICON} alt="" className="w-3.5 h-3.5" />
                    Steam профиль
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Кнопки действий */}
          <div className="flex gap-2 mt-5 pt-4 border-t border-white/8">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn-secondary px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!editName.trim()}
                  className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Сохранить
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="btn-secondary px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all duration-200 hover:scale-105"
                >
                  <img src="https://api.iconify.design/ph:pencil-bold.svg?color=%23a0a0a0" alt="" className="w-4 h-4" />
                  Редактировать
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/20 transition-all duration-200 flex items-center gap-2 hover:scale-105"
                >
                  <img src="https://api.iconify.design/ph:sign-out-bold.svg?color=%23f87171" alt="" className="w-4 h-4" />
                  Выйти
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: 'article-bold', label: 'Темы', value: totalPosts, color: 'text-blue-400' },
          { icon: 'chat-circle-bold', label: 'Ответы', value: totalReplies, color: 'text-green-400' },
          { icon: 'heart-bold', label: 'Лайки', value: totalLikes, color: 'text-red-400' },
          { icon: 'star-bold', label: 'Репутация', value: currentUser.reputation, color: 'text-amber-400' },
        ].map(s => (
          <div key={s.label} className="glass-strong rounded-xl p-4 gradient-border transition-all duration-300 hover:scale-[1.03] hover:bg-white/5 group">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg icon-box flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <img src={`https://api.iconify.design/ph:${s.icon}.svg?color=%23ffffff`} alt="" className="w-4 h-4" />
              </div>
              <div>
                <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-neutral-500">{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Последняя активность */}
      <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
        <div className="p-4 sm:p-5 border-b border-white/8 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl icon-box flex items-center justify-center">
            <img src="https://api.iconify.design/ph:clock-bold.svg?color=%23a0a0a0" alt="" className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-white text-sm">Последняя активность</h3>
        </div>
        <div className="divide-y divide-white/5">
          {recentActivity.length === 0 ? (
            <div className="p-6 text-center text-neutral-500 text-sm">Нет активности</div>
          ) : (
            recentActivity.map(a => (
              <button
                key={a.postId}
                onClick={() => setNavigation({ page: 'post', channelId: a.channelId, postId: a.postId })}
                className="w-full p-4 hover:bg-white/5 transition-all duration-200 flex items-center gap-3 text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110">
                  <img src="https://api.iconify.design/ph:article-bold.svg?color=%233b82f6" alt="" className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm truncate">{a.title}</p>
                  <p className="text-xs text-neutral-500">{formatDate(a.createdAt)}</p>
                </div>
                <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23505050" alt="" className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
