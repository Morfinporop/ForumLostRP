import { NavigationState } from '../types/forum';

interface ProfilePageProps {
  setNavigation: (nav: NavigationState) => void;
}

export default function ProfilePage({ setNavigation: _setNavigation }: ProfilePageProps) {
  void _setNavigation;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="glass-strong rounded-2xl p-8 gradient-border">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 rounded-2xl icon-box-glow flex items-center justify-center">
            <img src="https://api.iconify.design/ph:user-bold.svg?color=%23ffffff" alt="" className="w-12 h-12" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gradient mb-2">Профиль</h1>
            <p className="text-neutral-400">Управление вашим аккаунтом на форуме LostRP</p>
          </div>
        </div>
      </div>

      {/* Guest Status */}
      <div className="glass-strong rounded-2xl p-8 gradient-border">
        <div className="flex items-start gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neutral-700 to-neutral-800 flex items-center justify-center avatar">
            <img src="https://api.iconify.design/ph:user-bold.svg?color=%23a0a0a0" alt="" className="w-10 h-10" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-xl font-bold text-white">Гость</h2>
              <span className="badge badge-guest">Guest</span>
            </div>
            <p className="text-neutral-400 mb-4">
              Вы просматриваете форум как гость. Для полного доступа ко всем функциям необходима авторизация.
            </p>
            <div className="flex gap-3">
              <button className="btn-primary px-6 py-3 rounded-xl font-semibold flex items-center gap-2 opacity-50 cursor-not-allowed">
                <img src="https://api.iconify.design/ph:sign-in-bold.svg?color=%230a0a0a" alt="" className="w-5 h-5" />
                Войти
              </button>
              <button className="btn-secondary px-6 py-3 rounded-xl font-medium flex items-center gap-2 opacity-50 cursor-not-allowed">
                <img src="https://api.iconify.design/ph:user-plus-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
                Регистрация
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Coming Soon Features */}
      <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
        <div className="p-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl icon-box flex items-center justify-center">
              <img src="https://api.iconify.design/ph:rocket-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">Скоро будет доступно</h3>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <FeatureItem
            icon="https://api.iconify.design/ph:user-circle-bold.svg?color=%23707070"
            title="Личный профиль"
            description="Настройка аватара, статуса и личной информации"
          />
          <FeatureItem
            icon="https://api.iconify.design/ph:shield-check-bold.svg?color=%23707070"
            title="Система ролей"
            description="Администратор, Модератор, Пользователь и другие роли"
          />
          <FeatureItem
            icon="https://api.iconify.design/ph:steam-logo-bold.svg?color=%23707070"
            title="Авторизация через Steam"
            description="Быстрый вход через вашу учётную запись Steam"
          />
          <FeatureItem
            icon="https://api.iconify.design/ph:bell-bold.svg?color=%23707070"
            title="Уведомления"
            description="Оповещения об ответах и упоминаниях"
          />
          <FeatureItem
            icon="https://api.iconify.design/ph:chart-line-up-bold.svg?color=%23707070"
            title="Статистика активности"
            description="Ваши темы, ответы и репутация на форуме"
          />
        </div>
      </div>

      {/* Roles Preview */}
      <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
        <div className="p-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl icon-box flex items-center justify-center">
              <img src="https://api.iconify.design/ph:crown-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">Система ролей</h3>
          </div>
        </div>
        <div className="p-5 grid grid-cols-2 md:grid-cols-5 gap-4">
          <RoleCard
            title="Owner"
            color="bg-gradient-to-br from-yellow-500 to-amber-600"
            description="Владелец"
          />
          <RoleCard
            title="Admin"
            color="bg-gradient-to-br from-red-500 to-red-600"
            description="Администратор"
          />
          <RoleCard
            title="Moderator"
            color="bg-gradient-to-br from-blue-500 to-blue-600"
            description="Модератор"
          />
          <RoleCard
            title="User"
            color="bg-gradient-to-br from-green-500 to-green-600"
            description="Пользователь"
          />
          <RoleCard
            title="Guest"
            color="bg-gradient-to-br from-gray-500 to-gray-600"
            description="Гость"
          />
        </div>
      </div>
    </div>
  );
}

function FeatureItem({ 
  icon, 
  title, 
  description 
}: { 
  icon: string; 
  title: string; 
  description: string;
}) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl glass-light">
      <div className="w-10 h-10 rounded-xl icon-box flex items-center justify-center shrink-0">
        <img src={icon} alt="" className="w-5 h-5" />
      </div>
      <div>
        <h4 className="font-semibold text-white mb-1">{title}</h4>
        <p className="text-sm text-neutral-500">{description}</p>
      </div>
    </div>
  );
}

function RoleCard({
  title,
  color,
  description,
}: {
  title: string;
  color: string;
  description: string;
}) {
  return (
    <div className="glass-light rounded-xl p-4 text-center">
      <div className={`w-12 h-12 rounded-xl ${color} mx-auto mb-3 flex items-center justify-center shadow-lg`}>
        <img src="https://api.iconify.design/ph:user-bold.svg?color=%23ffffff" alt="" className="w-6 h-6" />
      </div>
      <div className="font-bold text-white text-sm mb-1">{title}</div>
      <div className="text-xs text-neutral-500">{description}</div>
    </div>
  );
}
