#!/bin/bash

# Скрипт для настройки нового репозитория
# Использование: ./setup-new-repo.sh новый-username название-репо

if [ $# -ne 2 ]; then
    echo "Использование: $0 <username> <repo-name>"
    echo "Пример: $0 myusername parcelflow"
    exit 1
fi

USERNAME=$1
REPO_NAME=$2

echo "🔧 Настройка репозитория для $USERNAME/$REPO_NAME"

# Обновляем package.json
sed -i.bak "s|\"homepage\": \".*\"|\"homepage\": \"https://$USERNAME.github.io/$REPO_NAME\"|" package.json
echo "✅ Обновлен package.json"

# Обновляем vite.config.ts если нужно другое название репо
if [ "$REPO_NAME" != "parcelflow" ]; then
    sed -i.bak "s|/parcelflow/|/$REPO_NAME/|" vite.config.ts
    echo "✅ Обновлен vite.config.ts"
fi

# Удаляем старый remote и добавляем новый
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$USERNAME/$REPO_NAME.git"
echo "✅ Настроен новый remote: https://github.com/$USERNAME/$REPO_NAME.git"

echo ""
echo "🚀 Готово! Теперь выполните:"
echo "git add ."
echo "git commit -m 'Update settings for new repository'"
echo "git push -u origin main"
echo ""
echo "📱 Сайт будет доступен по адресу:"
echo "https://$USERNAME.github.io/$REPO_NAME"