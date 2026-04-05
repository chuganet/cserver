/**
 * Имена файлов окружения по порядку: ранние — база, последующие перекрывают
 * (в т.ч. `.development.env` / `.production.env` поверх `.env`).
 *
 * @param envNode — значение `ENV_NODE` (или опции `envNode`) после trim; пустое — как «не задано».
 */
export function resolveEnvFileNames(envNode: string | undefined): readonly string[] {
  const t = envNode?.trim();
  if (!t) {
    return ['.env', '.env.local'];
  }
  const lower = t.toLowerCase();
  if (lower === 'dev' || lower === 'development' || lower.startsWith('develop')) {
    return ['.env', '.env.local', '.development.env'];
  }
  if (lower === 'prod' || lower === 'production') {
    return ['.env', '.env.local', '.production.env'];
  }
  return ['.env', '.env.local'];
}
