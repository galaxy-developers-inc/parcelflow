# 🚀 Инструкция по деплою на GitHub Pages

## Быстрый старт

1. **Создайте репозиторий на GitHub** или форкните этот проект
2. **Обновите настройки** в `package.json`:
   ```json
   {
     "homepage": "https://ваш-username.github.io/название-репозитория"
   }
   ```
3. **Запушьте код** в ветку `main`:
   ```bash
   git push origin main
   ```
4. **Включите GitHub Pages**:
   - Перейдите в Settings → Pages
   - Source: Deploy from a branch
   - Branch: gh-pages
   - Folder: / (root)

## Автоматический деплой

GitHub Actions автоматически:
- Соберет проект при пуше в `main`
- Задеплоит в ветку `gh-pages`
- Обновит сайт на GitHub Pages

## Ручной деплой

Если нужно задеплоить вручную:

```bash
# Сборка проекта
npm run build

# Деплой (требует установки gh-pages)
npm run deploy
```

## Проверка деплоя

После успешного деплоя сайт будет доступен по адресу:
`https://ваш-username.github.io/название-репозитория`

## Настройка домена (опционально)

1. Добавьте файл `CNAME` в папку `public/` с вашим доменом
2. Настройте DNS записи у регистратора домена
3. В настройках GitHub Pages укажите ваш домен

## Troubleshooting

### Проблема: 404 при переходе по прямым ссылкам
**Решение**: Файл `public/404.html` уже настроен для SPA маршрутизации

### Проблема: Неправильные пути к ресурсам
**Решение**: Проверьте `base` в `vite.config.ts` и `homepage` в `package.json`

### Проблема: GitHub Actions не запускается
**Решение**: Проверьте, что workflow файл находится в `.github/workflows/deploy.yml`