# logger (L1) — документация пакета

**Идентификатор пакета:** `L1`  
**Версия пакета:** `0.1.0-beta`  
**Расположение:** `src/infra/logger/`

Асинхронная очередь записи, уровни `error` … `trace`, транспорты **консоль** (ANSI) и **файл** (ротация по размеру), шаблон строки с плейсхолдерами, сериализация произвольных значений, child-логгеры, интеграция с **env-loader (E1)**.

---

## Импорт

```typescript
import {
  createLogger,
  createLoggerFromEnv,
  loadLoggerConfig,
  LOGGER_ENV_SCHEMA,
  ConsoleTransport,
  FileTransport,
} from '@logger';
```

---

## Конфигурация через окружение (E1)

Файлы подхватываются так же, как для всего проекта: см. документацию **E1** (`ENV_NODE`, `.env`, `.development.env`, `.production.env`).

### Переменные `LOGGER_*`

| Переменная | Описание | По умолчанию |
| ---------- | -------- | ------------ |
| `LOGGER_MIN_LEVEL` | `error` \| `warn` \| `info` \| `debug` \| `trace` | `info` |
| `LOGGER_CONSOLE` | Писать в консоль | `true` |
| `LOGGER_FILE` | Путь к файлу лога; пусто — без файлового транспорта | — |
| `LOGGER_FILE_MAX_BYTES` | Порог ротации (байты), только с `LOGGER_FILE` | — |
| `LOGGER_FILE_MAX_FILES` | Число архивов `name.1` … | `5` |
| `LOGGER_TEMPLATE` | Шаблон строки (`{timestamp}`, `{level}`, …) | см. `DEFAULT_LOG_TEMPLATE` |
| `LOGGER_METADATA_PREFIX` | Префикс перед `{metadata}` | — |
| `LOGGER_CONTEXT_PREFIX` | Префикс перед `{context}` | — |
| `LOGGER_MAX_DEPTH` | Глубина `inspect` / объектов | `4` |
| `LOGGER_MAX_ARRAY_ITEMS` | Лимит элементов массива в выводе | `50` |

```typescript
const log = createLoggerFromEnv({ cwd: process.cwd() });
await log.flush();
```

Или раздельно:

```typescript
import { loadEnv } from '@env-loader';
import { LOGGER_ENV_SCHEMA, loggerConfigFromEnv, Logger } from '@logger';

const env = loadEnv(LOGGER_ENV_SCHEMA, { cwd: process.cwd() });
const log = new Logger(loggerConfigFromEnv(env));
```

---

## API (кратко)

- **`Logger`**, **`createLogger(config?)`** — ручная конфигурация.
- **`loadLoggerConfig(options?)`**, **`createLoggerFromEnv(options?)`** — через E1.
- **`LOGGER_ENV_SCHEMA`** — схема для `loadEnv`.
- **`loggerConfigFromEnv(env)`** — сборка `LoggerConfig` из уже загруженного env.
- **`MessageFormatter`**, **`ConsoleTransport`**, **`FileTransport`**, **`attachGracefulShutdown`**.

Шаблон по умолчанию включает `{context}` для дочерних логгеров.

---

## Тесты

Из корня репозитория:

```bash
npm run test
```

Тесты: `src/infra/logger/__tests__/` (зеркало по областям: `core`, `config`, `formatters`, `utils`).

---

## Зависимости

Пакет **L1** зависит от **E1** только для модуля `config/` (импорт `@env-loader`). Остальной код автономен; цвета — встроенные ANSI.
