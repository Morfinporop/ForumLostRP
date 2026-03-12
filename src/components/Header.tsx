import { NavigationState } from '../types/forum';
import { useForumStore } from '../store/forumStore';

interface HeaderProps {
  navigation: NavigationState;
  setNavigation: (nav: NavigationState) => void;
}

const LOGO_URL = 'https://avatars.mds.yandex.net/i?id=d7a61ff81ae42fca28f44634ae3cee4d59d1fc05-9222386-images-thumbs&n=13';

export default function Header({ navigation, setNavigation }: HeaderProps) {
  const { stats } = useForumStore();

  return (
    <header className="glass-strong sticky top-0 z-50 glow-line">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => setNavigation({ page: 'home' })}
            className="flex items-center gap-4 hover:opacity-90 transition-all group"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-white/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <img 
                src={LOGO_URL} 
                alt="LostRP" 
                className="w-12 h-12 rounded-xl object-cover avatar relative z-10"
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gradient">LostRP</h1>
              <p className="text-xs text-neutral-500 font-medium tracking-wide">GARRY'S MOD SERVER</p>
            </div>
          </button>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <NavButton
              active={navigation.page === 'home'}
              onClick={() => setNavigation({ page: 'home' })}
              icon="https://api.iconify.design/ph:house-bold.svg?color=%23ffffff"
            >
              Главная
            </NavButton>
            <NavButton
              active={navigation.page === 'admin'}
              onClick={() => setNavigation({ page: 'admin' })}
              icon="https://api.iconify.design/ph:gear-six-bold.svg?color=%23ffffff"
            >
              Управление
            </NavButton>
            <NavButton
              active={navigation.page === 'profile'}
              onClick={() => setNavigation({ page: 'profile' })}
              icon="https://api.iconify.design/ph:user-bold.svg?color=%23ffffff"
            >
              Профиль
            </NavButton>
          </nav>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {/* Online Counter */}
            <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl glass-light">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium text-neutral-400">
                <span className="text-white">{stats.onlineMembers}</span> онлайн
              </span>
            </div>

            {/* Mobile Menu */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={() => setNavigation({ page: 'admin' })}
                className="p-3 rounded-xl btn-secondary"
              >
                <img src="https://api.iconify.design/ph:gear-six-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
              </button>
              <button
                onClick={() => setNavigation({ page: 'profile' })}
                className="p-3 rounded-xl btn-secondary"
              >
                <img src="https://api.iconify.design/ph:user-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function NavButton({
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
      className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
        active
          ? 'bg-white/12 text-white border border-white/15 glow'
          : 'text-neutral-400 hover:text-white hover:bg-white/8 border border-transparent'
      }`}
    >
      <img 
        src={icon} 
        alt="" 
        className="w-4 h-4" 
        style={{ filter: active ? 'none' : 'brightness(0.6)' }}
      />
      {children}
    </button>
  );
}
