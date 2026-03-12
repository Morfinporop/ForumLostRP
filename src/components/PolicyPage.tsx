import { NavigationState } from '../types/forum';

interface PolicyPageProps {
  setNavigation: (nav: NavigationState) => void;
}

export default function PolicyPage({ setNavigation }: PolicyPageProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="glass-strong rounded-2xl p-8 gradient-border">
        <div className="flex items-center gap-2 text-sm mb-4">
          <button
            onClick={() => setNavigation({ page: 'home' })}
            className="text-neutral-500 hover:text-white transition-colors font-medium"
          >
            Главная
          </button>
          <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-4 h-4" />
          <span className="text-white font-medium">Политика конфиденциальности</span>
        </div>
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl icon-box-glow flex items-center justify-center">
            <img src="https://api.iconify.design/ph:shield-check-bold.svg?color=%23ffffff" alt="" className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gradient">Политика конфиденциальности</h1>
            <p className="text-neutral-400 mt-1">Последнее обновление: Январь 2025</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="glass-strong rounded-2xl p-8 gradient-border">
        <div className="prose prose-invert max-w-none">
          <Section title="1. Общие положения">
            <p>
              Настоящая Политика конфиденциальности определяет порядок обработки и защиты 
              персональных данных пользователей форума LostRP. Используя форум, вы соглашаетесь 
              с условиями данной политики.
            </p>
          </Section>

          <Section title="2. Собираемые данные">
            <p>Мы можем собирать следующую информацию:</p>
            <ul>
              <li>Данные Steam аккаунта (при авторизации)</li>
              <li>IP-адрес и информация о браузере</li>
              <li>Контент, который вы публикуете на форуме</li>
              <li>Данные об активности на форуме</li>
            </ul>
          </Section>

          <Section title="3. Использование данных">
            <p>Собранные данные используются для:</p>
            <ul>
              <li>Обеспечения работы форума</li>
              <li>Идентификации пользователей</li>
              <li>Модерации контента</li>
              <li>Улучшения качества сервиса</li>
              <li>Связи с пользователями</li>
            </ul>
          </Section>

          <Section title="4. Защита данных">
            <p>
              Мы принимаем все необходимые меры для защиты ваших персональных данных 
              от несанкционированного доступа, изменения, раскрытия или уничтожения.
            </p>
          </Section>

          <Section title="5. Cookies">
            <p>
              Форум использует cookies для хранения пользовательских настроек и обеспечения 
              корректной работы сервиса. Вы можете отключить cookies в настройках браузера.
            </p>
          </Section>

          <Section title="6. Передача данных третьим лицам">
            <p>
              Мы не передаём ваши персональные данные третьим лицам, за исключением случаев, 
              предусмотренных законодательством.
            </p>
          </Section>

          <Section title="7. Права пользователей">
            <p>Вы имеете право:</p>
            <ul>
              <li>Запросить информацию о ваших данных</li>
              <li>Потребовать удаление ваших данных</li>
              <li>Отозвать согласие на обработку данных</li>
            </ul>
          </Section>

          <Section title="8. Контакты">
            <p>
              По всем вопросам, связанным с политикой конфиденциальности, вы можете 
              обратиться к администрации форума или через Discord сервера.
            </p>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8 last:mb-0">
      <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg icon-box flex items-center justify-center">
          <img src="https://api.iconify.design/ph:article-bold.svg?color=%23707070" alt="" className="w-4 h-4" />
        </div>
        {title}
      </h2>
      <div className="text-neutral-400 leading-relaxed pl-11 space-y-3">
        {children}
      </div>
    </div>
  );
}
