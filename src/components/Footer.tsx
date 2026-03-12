import { NavigationState } from '../types/forum';

interface FooterProps {
  setNavigation: (nav: NavigationState) => void;
}

const LOGO_URL = 'https://avatars.mds.yandex.net/i?id=d7a61ff81ae42fca28f44634ae3cee4d59d1fc05-9222386-images-thumbs&n=13';

export default function Footer({ setNavigation }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="glass-strong mt-auto relative z-10">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-4 mb-4">
              <img 
                src={LOGO_URL} 
                alt="LostRP" 
                className="w-12 h-12 rounded-xl object-cover avatar"
              />
              <div>
                <h3 className="text-xl font-bold text-gradient">LostRP</h3>
                <p className="text-xs text-neutral-500 font-medium tracking-wide">GARRY'S MOD SERVER</p>
              </div>
            </div>
            <p className="text-neutral-400 text-sm leading-relaxed max-w-md">
              Официальный форум сервера LostRP. Здесь вы можете подать жалобу на администрацию, 
              предложить идеи для улучшения сервера и обсудить игровые вопросы с другими игроками.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold text-white mb-4">Навигация</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setNavigation({ page: 'home' })}
                  className="text-neutral-400 hover:text-white transition-colors text-sm"
                >
                  Главная
                </button>
              </li>
              <li>
                <button
                  onClick={() => setNavigation({ page: 'admin' })}
                  className="text-neutral-400 hover:text-white transition-colors text-sm"
                >
                  Управление
                </button>
              </li>
              <li>
                <button
                  onClick={() => setNavigation({ page: 'profile' })}
                  className="text-neutral-400 hover:text-white transition-colors text-sm"
                >
                  Профиль
                </button>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-bold text-white mb-4">Информация</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setNavigation({ page: 'terms' })}
                  className="text-neutral-400 hover:text-white transition-colors text-sm"
                >
                  Правила форума
                </button>
              </li>
              <li>
                <button
                  onClick={() => setNavigation({ page: 'policy' })}
                  className="text-neutral-400 hover:text-white transition-colors text-sm"
                >
                  Политика конфиденциальности
                </button>
              </li>
              <li>
                <button
                  onClick={() => setNavigation({ page: 'about' })}
                  className="text-neutral-400 hover:text-white transition-colors text-sm"
                >
                  О проекте
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="divider mb-6" />

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <p className="text-neutral-500 text-sm">
              © 2024-{currentYear} LostRP. Все права защищены.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="tag">v2.0.26</span>
            <span className="tag flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Online
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
