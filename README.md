# AI Character Chat

Веб-приложение для общения с персонажами на основе ИИ.

## Возможности

1. **Выбор персонажа** - Выберите одного из доступных персонажей для переписки
2. **Переписка с ИИ** - Общайтесь с персонажем, за которого отвечает искусственный интеллект
3. **Создание персонажа вручную** - Создайте своего уникального персонажа, заполнив форму
4. **Создание персонажа с помощью ИИ** - Опишите концепцию, и ИИ создаст персонажа за вас

## Структура проекта

```
/workspace
├── backend/          # Серверная часть (Node.js + Express)
│   ├── server.js     # Основной сервер
│   ├── .env.example  # Пример файла окружения
│   └── package.json
└── frontend/         # Клиентская часть (React + Vite)
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── index.css
    │   └── components/
    │       ├── CharacterList.jsx
    │       ├── ChatArea.jsx
    │       └── CreateCharacterModal.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Установка и запуск

### Backend

```bash
cd /workspace/backend
npm install
cp .env.example .env
# Отредактируйте .env и добавьте ваш OPENAI_API_KEY
node server.js
```

Сервер запустится на http://localhost:3001

### Frontend

```bash
cd /workspace/frontend
npm install
npm run dev
```

Приложение запустится на http://localhost:3000

## Конфигурация

Для работы функций ИИ необходимо указать API ключ OpenAI в файле `/workspace/backend/.env`:

```
OPENAI_API_KEY=ваш_ключ_here
```

Без ключа приложение будет работать в демо-режиме с заглушками вместо ответов ИИ.

## API Endpoints

- `GET /api/characters` - Получить всех персонажей
- `GET /api/characters/:id` - Получить конкретного персонажа
- `POST /api/characters/manual` - Создать персонажа вручную
- `POST /api/characters/ai` - Создать персонажа с помощью ИИ
- `GET /api/characters/:id/messages` - Получить сообщения персонажа
- `POST /api/characters/:id/messages` - Отправить сообщение и получить ответ
- `DELETE /api/characters/:id` - Удалить персонажа

## Технологии

**Backend:**
- Node.js
- Express
- Better-SQLite3 (база данных)
- OpenAI API

**Frontend:**
- React 19
- Vite
- CSS3
