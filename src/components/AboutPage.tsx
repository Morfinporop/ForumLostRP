import { NavigationState } from '../types/forum';

interface AboutPageProps {
  setNavigation: (nav: NavigationState) => void;
}

const LOGO_URL = 'https://avatars.mds.yandex.net/i?id=d7a61ff81ae42fca28f44634ae3cee4d59d1fc05-9222386-images-thumbs&n=13';

export default function AboutPage({ setNavigation }: AboutPageProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="glass-strong rounded-2xl p-8 gradient-border glow">
        <div className="flex items-center gap-2 text-sm mb-6">
          <button
            onClick={() => setNavigation({ page: 'home' })}
            className="text-neutral-500 hover:text-white transition-colors font-medium"
          >
            Главная
          </button>
          <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-4 h-4" />
          <span className="text-white font-medium">О проекте</span>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            <div className="absolute inset-0 bg-white/20 rounded-3xl blur-2xl" />
            <img 
              src={LOGO_URL} 
              alt="LostRP" 
              className="w-32 h-32 rounded-3xl object-cover avatar relative z-10"
            />
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-bold text-gradient mb-3">LostRP Forum</h1>
            <p className="text-neutral-400 text-lg max-w-lg">
              Официальный форум сервера Garry's Mod. Место для общения игроков, 
              подачи жалоб и предложений.
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon="https://api.iconify.design/ph:calendar-bold.svg?color=%23ffffff"
          value="2024"
          label="Год основания"
          color="from-blue-500 to-blue-600"
        />
        <StatCard
          icon="https://api.iconify.design/ph:code-bold.svg?color=%23ffffff"
          value="2.0.26"
          label="Версия форума"
          color="from-green-500 to-green-600"
        />
        <StatCard
          icon="https://api.iconify.design/ph:game-controller-bold.svg?color=%23ffffff"
          value="GMod"
          label="Платформа"
          color="from-purple-500 to-purple-600"
        />
        <StatCard
          icon="https://api.iconify.design/ph:globe-bold.svg?color=%23ffffff"
          value="RU"
          label="Регион"
          color="from-red-500 to-red-600"
        />
      </div>

      {/* Features */}
      <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
        <div className="p-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl icon-box-glow flex items-center justify-center">
              <img src="https://api.iconify.design/ph:star-bold.svg?color=%23ffffff" alt="" className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-white text-lg">Возможности форума</h2>
          </div>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <FeatureCard
            icon="https://api.iconify.design/ph:warning-octagon-bold.svg?color=%23f87171"
            title="Жалобы на администрацию"
            description="Подавайте жалобы на нарушения со стороны администраторов и модераторов сервера"
          />
          <FeatureCard
            icon="https://api.iconify.design/ph:lightbulb-bold.svg?color=%23fbbf24"
            title="Предложения для сервера"
            description="Делитесь своими идеями по улучшению геймплея и сервера в целом"
          />
          <FeatureCard
            icon="https://api.iconify.design/ph:question-bold.svg?color=%233b82f6"
            title="Помощь и поддержка"
            description="Задавайте вопросы и получайте ответы от сообщества и администрации"
          />
          <FeatureCard
            icon="https://api.iconify.design/ph:newspaper-bold.svg?color=%2322c55e"
            title="Новости проекта"
            description="Следите за обновлениями, ивентами и изменениями на сервере"
          />
        </div>
      </div>

      {/* Timeline */}
      <div className="glass-strong rounded-2xl overflow-hidden gradient-border">
        <div className="p-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl icon-box flex items-center justify-center">
              <img src="https://api.iconify.design/ph:clock-clockwise-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-white text-lg">История развития</h2>
          </div>
        </div>
        <div className="p-5 space-y-6">
          <TimelineItem
            year="2024"
            title="Запуск проекта"
            description="Создание сервера LostRP и первой версии форума"
          />
          <TimelineItem
            year="2025"
            title="Обновление 2.0"
            description="Полная переработка дизайна форума, новый современный интерфейс"
          />
          <TimelineItem
            year="2026"
            title="Текущая версия"
            description="Актуальная версия форума с улучшенным функционалом"
            active
          />
        </div>
      </div>

      {/* Tech Stack */}
      <div className="glass-strong rounded-2xl p-6 gradient-border">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl icon-box flex items-center justify-center">
            <img src="https://api.iconify.design/ph:cpu-bold.svg?color=%23a0a0a0" alt="" className="w-5 h-5" />
          </div>
          <h2 className="font-bold text-white">Технологии</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <TechBadge name="React" />
          <TechBadge name="TypeScript" />
          <TechBadge name="Tailwind CSS" />
          <TechBadge name="Vite" />
          <TechBadge name="Zustand" />
          <TechBadge name="Node.js" />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
  color,
}: {
  icon: string;
  value: string;
  label: string;
  color: string;
}) {
  return (
    <div className="glass-strong rounded-2xl p-5 text-center gradient-border">
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} mx-auto mb-3 flex items-center justify-center shadow-lg`}>
        <img src={icon} alt="" className="w-6 h-6" />
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-neutral-500">{label}</div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="glass-light rounded-xl p-5 hover:bg-white/8 transition-all">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl icon-box flex items-center justify-center shrink-0">
          <img src={icon} alt="" className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-semibold text-white mb-1">{title}</h3>
          <p className="text-sm text-neutral-500 leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  );
}

function TimelineItem({
  year,
  title,
  description,
  active,
}: {
  year: string;
  title: string;
  description: string;
  active?: boolean;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          active ? 'bg-white text-black font-bold' : 'icon-box'
        }`}>
          {year.slice(-2)}
        </div>
        <div className="w-px flex-1 bg-white/10 mt-2" />
      </div>
      <div className="pb-6">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold text-white">{title}</h3>
          {active && <span className="tag text-xs bg-green-500/20 border-green-500/30 text-green-400">Сейчас</span>}
        </div>
        <p className="text-sm text-neutral-500">{description}</p>
      </div>
    </div>
  );
}

function TechBadge({ name }: { name: string }) {
  return (
    <span className="tag px-4 py-2 font-medium">{name}</span>
  );
}
