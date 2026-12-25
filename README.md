# frontend-practice-02

# Reading Tracker — Практическая работа №3

Веб-приложение для учёта прочитанных книг. Проект использует React и Vite на frontend, FastAPI на backend и SQLite для хранения данных.

## Технологии

- **Frontend:** React, JavaScript, Vite
- **Backend:** Python, FastAPI, Uvicorn, Pydantic
- **Database:** SQLite
- **Network access:** Tailscale Serve (HTTPS)

## Структура проекта

```text
frontend-practice-02/
├── backend/
│   ├── main.py
│   └── requirements.txt
├── app/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── data.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

Файл базы данных `backend/books.sqlite3` создаётся автоматически при первом запуске backend и не хранится в Git.

## 1. Запуск Backend

Требуется установленный Python 3.

Из корневой папки проекта выполните:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend будет доступен по адресу:

http://127.0.0.1:8000

Интерактивная документация API (Swagger):

http://127.0.0.1:8000/docs

## 2. Запуск Frontend

Откройте второй терминал в корневой папке проекта:

```bash
cd app
npm install
npm run dev
```

Frontend будет доступен по адресу:

http://localhost:5173

## 3. API

Frontend взаимодействует с backend через Vite proxy.

Настройка находится в `app/vite.config.js`:

- `/api` перенаправляется на `http://127.0.0.1:8000`;
- frontend работает на порту `5173`;
- порт задан через `strictPort`.

Основные API-маршруты:

| Метод | Endpoint | Назначение |
|---|---|---|
| GET | `/api/books` | Получение списка книг |
| GET | `/api/books/{id}` | Получение одной книги |
| POST | `/api/books` | Добавление книги |
| PATCH | `/api/books/{id}` | Изменение книги |
| DELETE | `/api/books/{id}` | Удаление книги |
| GET | `/api/health` | Проверка состояния API |

Входные данные проверяются с помощью Pydantic.

## 4. Хранение данных

Данные хранятся в SQLite в файле:

`backend/books.sqlite3`

Таблица `books` содержит:
- `id` — идентификатор записи;
- `title` — название книги;
- `category` — категория;
- `priority` — приоритет;
- `done` — статус выполнения.

Данные сохраняются между перезапусками backend.

## 5. Удалённый доступ через Tailscale

Для приватного HTTPS-доступа используется Tailscale Serve.

Предварительные условия:
- Tailscale установлен на компьютере;
- компьютер авторизован в tailnet;
- backend и frontend запущены;
- устройство подключено к Tailscale.

Запуск Serve:

```bash
tailscale serve --bg 5173
```

Проверка конфигурации:

```bash
tailscale serve status
```

Tailscale выдаёт HTTPS-адрес вида:

`https://<device-name>.<tailnet-name>.ts.net`

Для доступа с телефона необходимо установить Tailscale и войти в тот же tailnet.

Приложение доступно через приватную сеть Tailscale, в том числе при использовании мобильного интернета.

Публичный Tailscale Funnel не используется.

## 6. Проверенные возможности

- Добавление книг.
- Просмотр списка книг.
- Редактирование записей.
- Изменение статуса книги.
- Удаление записей.
- Фильтрация и сортировка.
- Отображение статистики.
- Валидация входных данных.
- Обработка ошибок API.
- Сохранение данных в SQLite.
- Сохранение данных после перезапуска backend.
- Доступ к приложению с компьютера и телефона через HTTPS.

## 7. Примечания

- Backend и frontend запускаются в отдельных терминалах.
- Для работы приложения оба сервера должны оставаться запущенными.
- Виртуальное окружение Python, `node_modules`, сборка `dist` и файл SQLite исключены из Git.
- Для повторного запуска достаточно активировать виртуальное окружение и запустить Uvicorn, а затем запустить Vite.
