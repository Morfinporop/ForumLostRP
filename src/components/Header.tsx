import { useEffect, useRef, useState } from 'react';
import { NavigationState } from '../types/forum';
import { useForumStore } from '../store/forumStore';

interface HeaderProps {
  navigation: NavigationState;
  setNavigation: (nav: NavigationState) => void;
}

const LOGO_URL = 'https://www.alphr.com/wp-content/uploads/2022/07/z19-1200x1200.png';

export default function Header({ navigation, setNavigation }: HeaderProps) {
  const { stats, refreshOnlineCount, currentUser, notifications, markNotificationRead, markAllNotificationsRead } = useForumStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Рефы для закрытия по клику вне
  const notifWrapRef = useRef<HTMLDivElement>(null);
  const mobileWrapRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    refreshOnlineCount();
    const interval = setInterval(refreshOnlineCount, 10000);
    return () => clearInterval(interval);
  }, [refreshOnlineCount]);

  // Закрытие дропдаунов при клике вне
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (mobileWrapRef.current && !mobileWrapRef.current.contains(e.target as Node)) {
        setShowMobileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <header className="glass-strong sticky top-0 z-50 glow-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between gap-4">

          {/* Логотип */}
          <button
            onClick={() => setNavigation({ page: 'home' })}
            className="flex items-center gap-3 group transition-all duration-300 hover:scale-[1.02] shrink-0"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-white/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <img
                src={LOGO_URL}
                alt="LostRP"
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover avatar relative z-10 transition-transform duration-300 group-hover:rotate-3"
              />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gradient">LostRP</h1>
              <p className="text-[10px] sm:text-xs text-neutral-500 font-medium tracking-wide">GARRY'S MOD SERVER</p>
            </div>
          </button>

          {/* Навигация десктоп */}
          <nav className="hidden md:flex items-center gap-2">
            <NavButton active={navigation.page === 'home'} onClick={() => setNavigation({ page: 'home' })} icon="ph:house-bold">
              Главная
            </NavButton>
            <NavButton active={navigation.page === 'admin'} onClick={() => setNavigation({ page: 'admin' })} icon="ph:gear-six-bold">
              Управление
            </NavButton>
            <NavButton active={navigation.page === 'profile'} onClick={() => setNavigation({ page: 'profile' })} icon="ph:user-bold">
              Профиль
            </NavButton>
          </nav>

          {/* Правая часть */}
          <div className="flex items-center gap-2 shrink-0">

            {/* Уведомления — ФИКСИРОВАННОЕ позиционирование */}
            {currentUser && (
              <div ref={notifWrapRef} style={{ position: 'relative', display: 'inline-block' }}>
                <button
                  onClick={() => {
                    setShowNotifications(v => !v);
                    setShowMobileMenu(false);
                  }}
                  className="relative p-2.5 sm:p-3 rounded-xl btn-secondary transition-all duration-200 hover:scale-105"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <img src="https://api.iconify.design/ph:bell-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
                      style={{ animation: 'pulse 2s infinite' }}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Дропдаун уведомлений — абсолютно позиционирован, не влияет на layout */}
                {showNotifications && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 10px)',
                      right: 0,
                      width: '320px',
                      zIndex: 99999,
                    }}
                    className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-scale-in"
                  >
                    <div className="p-4 border-b border-white/10 flex items-center justify-between">
                      <h3 className="font-bold text-white text-sm">Уведомления</h3>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllNotificationsRead()}
                          className="text-xs text-neutral-400 hover:text-white transition-colors"
                        >
                          Прочитать все
                        </button>
                      )}
                    </div>
                    <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-neutral-500 text-sm">Нет уведомлений</div>
                      ) : (
                        notifications.slice(0, 10).map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => {
                              markNotificationRead(notif.id);
                              if (notif.link) {
                                setNavigation({ page: 'post', channelId: notif.link.channelId, postId: notif.link.postId });
                              }
                              setShowNotifications(false);
                            }}
                            className={`p-4 border-b border-white/5 hover:bg-white/5 cursor-pointer transition-all ${!notif.read ? 'bg-white/3' : ''}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                notif.type === 'reply' ? 'bg-blue-500/20' :
                                notif.type === 'like' ? 'bg-red-500/20' :
                                notif.type === 'mention' ? 'bg-amber-500/20' : 'bg-white/10'
                              }`}>
                                <img src={`https://api.iconify.design/ph:${
                                  notif.type === 'reply' ? 'chat-circle-bold' :
                                  notif.type === 'like' ? 'heart-bold' :
                                  notif.type === 'mention' ? 'at-bold' : 'bell-bold'
                                }.svg?color=%23ffffff`} alt="" className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-white text-sm">{notif.title}</p>
                                <p className="text-xs text-neutral-400 truncate">{notif.message}</p>
                              </div>
                              {!notif.read && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-2 animate-pulse" />}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Онлайн */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl glass-light">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-medium text-neutral-400">
                <span className="text-white font-bold">{stats.onlineMembers}</span> онлайн
              </span>
            </div>



            {/* Мобильное меню */}
            <div ref={mobileWrapRef} style={{ position: 'relative', display: 'inline-block' }} className="md:hidden">
              <button
                onClick={() => { setShowMobileMenu(v => !v); setShowNotifications(false); }}
                className="p-2.5 rounded-xl btn-secondary transition-all duration-200 hover:scale-105"
              >
                <img
                  src={showMobileMenu
                    ? "https://api.iconify.design/ph:x-bold.svg?color=%23a0a0a0"
                    : "https://api.iconify.design/ph:list-bold.svg?color=%23a0a0a0"
                  }
                  alt=""
                  className="w-5 h-5"
                />
              </button>

              {showMobileMenu && (
                <div
                  style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, width: '220px', zIndex: 99999 }}
                  className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-scale-in"
                >
                  <div className="p-2">
                    <MobileNavBtn onClick={() => { setNavigation({ page: 'home' }); setShowMobileMenu(false); }} icon="ph:house-bold">Главная</MobileNavBtn>
                    <MobileNavBtn onClick={() => { setNavigation({ page: 'admin' }); setShowMobileMenu(false); }} icon="ph:gear-six-bold">Управление</MobileNavBtn>
                    <MobileNavBtn onClick={() => { setNavigation({ page: 'profile' }); setShowMobileMenu(false); }} icon="ph:user-bold">Профиль</MobileNavBtn>
                  </div>
                  <div className="border-t border-white/10 p-3">
                    <div className="flex items-center gap-2 text-sm text-neutral-400">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-white font-bold">{stats.onlineMembers}</span> онлайн
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function NavButton({ children, active, onClick, icon }: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  icon: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-[1.02] ${
        active
          ? 'bg-white/12 text-white border border-white/15 glow'
          : 'text-neutral-400 hover:text-white hover:bg-white/8 border border-transparent'
      }`}
    >
      <img
        src={`https://api.iconify.design/${icon}.svg?color=%23ffffff`}
        alt=""
        className="w-4 h-4"
        style={{ filter: active ? 'none' : 'brightness(0.6)' }}
      />
      {children}
    </button>
  );
}

function MobileNavBtn({ children, onClick, icon }: {
  children: React.ReactNode;
  onClick: () => void;
  icon: string;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-neutral-300 hover:text-white hover:bg-white/10 transition-all duration-200"
    >
      <img src={`https://api.iconify.design/${icon}.svg?color=%23a0a0a0`} alt="" className="w-5 h-5" />
      {children}
    </button>
  );
}
