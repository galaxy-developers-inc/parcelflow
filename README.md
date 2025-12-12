# ParcelFlow - Система управления посылками

Веб-приложение для управления посылками с поддержкой трех ролей: клиент, логист и администратор.

## 🚀 Возможности

- **Клиент**: Создание посылок, загрузка документов, отслеживание статуса
- **Логист**: Получение назначений, подтверждение получения, загрузка фото доставки  
- **Админ**: Управление пользователями, назначение логистов, контроль процесса

## 🛠 Технологии

- **Frontend**: React 18, TypeScript, Vite
- **UI**: Tailwind CSS, Radix UI, shadcn/ui
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Деплой**: GitHub Pages

## 📦 Установка и запуск

```bash
# Клонирование репозитория
git clone https://github.com/username/parcelflow.git
cd parcelflow

# Установка зависимостей
npm install

# Запуск в режиме разработки
npm run dev

# Сборка для продакшена
npm run build

# Деплой на GitHub Pages
npm run deploy
```

## 🌐 Деплой на GitHub Pages

1. **Форкните репозиторий** или создайте новый на GitHub
2. **Обновите настройки** в `package.json`:
   ```json
   {
     "homepage": "https://ваш-username.github.io/parcelflow"
   }
   ```
3. **Обновите base path** в `vite.config.ts` если нужно
4. **Запушьте код** в ветку `main` или `master`
5. **GitHub Actions** автоматически соберет и задеплоит приложение
6. **Включите GitHub Pages** в настройках репозитория (Settings → Pages → Source: gh-pages branch)

## ⚙️ Настройка окружения

Создайте файл `.env` с переменными Supabase:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
VITE_SUPABASE_PROJECT_ID=your_project_id
```

## 🗄️ База данных

Проект использует Supabase с настроенными:
- Таблицами для пользователей, посылок, уведомлений
- RLS политиками безопасности
- Триггерами и функциями
- Хранилищем файлов

## 🔧 Разработка

```bash
# Линтинг
npm run lint

# Предварительный просмотр сборки
npm run preview
```

## 📝 Лицензия

MIT License