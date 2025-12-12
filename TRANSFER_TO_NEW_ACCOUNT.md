# 📋 Перенос проекта на новый GitHub аккаунт

## Шаг 1: Создание нового репозитория

1. **Войдите в новый GitHub аккаунт**
2. **Создайте новый репозиторий**:
   - Название: `parcelflow` (или любое другое)
   - Описание: "Система управления посылками"
   - Публичный репозиторий
   - **НЕ** инициализируйте с README, .gitignore или лицензией

## Шаг 2: Обновление настроек проекта

1. **Обновите `package.json`**:
   ```json
   {
     "homepage": "https://ваш-новый-username.github.io/parcelflow"
   }
   ```

2. **Проверьте `vite.config.ts`** (уже настроен):
   ```typescript
   base: mode === "production" ? "/parcelflow/" : "/",
   ```

## Шаг 3: Перенос кода

```bash
# Удалите старый remote
git remote remove origin

# Добавьте новый remote (замените на ваш новый репозиторий)
git remote add origin https://github.com/ваш-новый-username/parcelflow.git

# Или через SSH (если настроен)
git remote add origin git@github.com:ваш-новый-username/parcelflow.git

# Запушьте код
git push -u origin main
```

## Шаг 4: Настройка GitHub Pages

1. **Перейдите в Settings → Pages** вашего нового репозитория
2. **Source**: Deploy from a branch
3. **Branch**: gh-pages (будет создана автоматически после первого деплоя)
4. **Folder**: / (root)

## Шаг 5: Первый деплой

GitHub Actions автоматически запустится после пуша и создаст ветку `gh-pages`.

Сайт будет доступен по адресу:
`https://ваш-новый-username.github.io/parcelflow`

## Альтернативный способ - через архив

Если не хотите сохранять историю git:

1. **Скачайте проект как ZIP**
2. **Распакуйте в новую папку**
3. **Инициализируйте новый git репозиторий**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/ваш-новый-username/parcelflow.git
   git push -u origin main
   ```

## Проверка

После успешного деплоя:
- ✅ Сайт открывается по новому адресу
- ✅ Авторизация работает (Supabase настройки остаются те же)
- ✅ Все функции работают корректно