import { NavigationState } from '../types/forum';

interface FooterProps {
  setNavigation: (nav: NavigationState) => void;
}

const LOGO_URL = 'https://www.alphr.com/wp-content/uploads/2022/07/z19-1200x1200.png';
const DISCORD_URL = 'https://discord.gg/JhH7Tqfe3V';

export default function Footer({ setNavigation }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="glass-strong mt-auto relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mb-6 sm:mb-8">
          {/* Brand */}
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3 sm:gap-4 mb-4">
              <img 
                src={LOGO_URL} 
                alt="LostRP" 
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover avatar"
              />
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-gradient">LostRP</h3>
                <p className="text-[10px] sm:text-xs text-neutral-500 font-medium tracking-wide">GARRY'S MOD SERVER</p>
              </div>
            </div>
            <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed max-w-md mb-4">
              Официальный форум сервера LostRP. Здесь вы можете подать жалобу на администрацию, 
              предложить идеи для улучшения сервера и обсудить игровые вопросы с другими игроками.
            </p>
            {/* Discord Button */}
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl btn-secondary text-sm font-medium hover:bg-[#5865F2]/20 hover:border-[#5865F2]/50 transition-all"
            >
              <img src="https://api.iconify.design/ph:discord-logo-bold.svg?color=%235865F2" alt="" className="w-5 h-5" />
              Присоединиться к Discord
            </a>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold text-white mb-3 sm:mb-4 text-sm sm:text-base">Навигация</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setNavigation({ page: 'home' })}
                  className="text-neutral-400 hover:text-white transition-colors text-xs sm:text-sm"
                >
                  Главная
                </button>
              </li>
              <li>
                <button
                  onClick={() => setNavigation({ page: 'admin' })}
                  className="text-neutral-400 hover:text-white transition-colors text-xs sm:text-sm"
                >
                  Управление
                </button>
              </li>
              <li>
                <button
                  onClick={() => setNavigation({ page: 'profile' })}
                  className="text-neutral-400 hover:text-white transition-colors text-xs sm:text-sm"
                >
                  Профиль
                </button>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-bold text-white mb-3 sm:mb-4 text-sm sm:text-base">Информация</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setNavigation({ page: 'terms' })}
                  className="text-neutral-400 hover:text-white transition-colors text-xs sm:text-sm"
                >
                  Правила форума
                </button>
              </li>
              <li>
                <button
                  onClick={() => setNavigation({ page: 'policy' })}
                  className="text-neutral-400 hover:text-white transition-colors text-xs sm:text-sm"
                >
                  Политика конфиденциальности
                </button>
              </li>
              <li>
                <button
                  onClick={() => setNavigation({ page: 'about' })}
                  className="text-neutral-400 hover:text-white transition-colors text-xs sm:text-sm"
                >
                  О проекте
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="divider mb-4 sm:mb-6" />

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-4">
            <p className="text-neutral-500 text-xs sm:text-sm text-center sm:text-left">
              © 2024-{currentYear} LostRP. Все права защищены.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="tag text-xs">v2.0.26</span>
            <span className="tag flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Online
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
