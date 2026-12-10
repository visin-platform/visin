/**
 * What differed between the settings of compared runs.
 *
 * A config is an open object, so it is flattened to dotted paths (`optimizer.lr`) and compared path by path. A list
 * is one value, compared as a whole: `[1, 2]` against `[1, 3]` is one difference, not two. A path one run has and
 * another lacks is a difference too, shown as missing on the run without it.
 */

export interface ConfiguredRun {
  id: string;
  name: string;
  config: Record<string, unknown> | null | undefined;
}

export interface SettingRow {
  path: string;
  /** One per compared run with a config, in their order, as text; `undefined` where that run does not set it. */
  values: (string | undefined)[];
}

export interface ConfigDiff {
  /** The runs compared: those that have a config. */
  runs: { id: string; name: string }[];
  /** Runs left out because they have no config, or none the caller can read. */
  without: { id: string; name: string }[];
  differing: SettingRow[];
  same: SettingRow[];
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** A setting as text: strings as they are, everything else as JSON. */
const shown = (value: unknown): string => (typeof value === 'string' ? value : JSON.stringify(value));

/**
 * Every leaf of `config` by its dotted path, as stored. An empty object is a leaf, so a run that sets `{}` is not
 * missing it.
 */
export function flattenConfig(config: Record<string, unknown>, prefix = ''): Map<string, unknown> {
  const leaves = new Map<string, unknown>();
  for (const [key, value] of Object.entries(config)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (isPlainObject(value) && Object.keys(value).length > 0) {
      for (const [leaf, inner] of flattenConfig(value, path)) leaves.set(leaf, inner);
    } else {
      leaves.set(path, value);
    }
  }
  return leaves;
}

export function configDiff(runs: ConfiguredRun[]): ConfigDiff {
  const configured = runs.filter((run) => isPlainObject(run.config));
  const without = runs.filter((run) => !isPlainObject(run.config)).map(({ id, name }) => ({ id, name }));
  const flat = configured.map((run) => flattenConfig(run.config as Record<string, unknown>));
  const paths = [...new Set(flat.flatMap((leaves) => [...leaves.keys()]))].sort((a, b) => a.localeCompare(b));

  const differing: SettingRow[] = [];
  const same: SettingRow[] = [];
  for (const path of paths) {
    // Compared as JSON, so `1` and `"1"` differ although both read as 1.
    const keys = flat.map((leaves) => (leaves.has(path) ? JSON.stringify(leaves.get(path)) : undefined));
    const values = flat.map((leaves) => (leaves.has(path) ? shown(leaves.get(path)) : undefined));
    (keys.every((key) => key === keys[0]) ? same : differing).push({ path, values });
  }
  return { runs: configured.map(({ id, name }) => ({ id, name })), without, differing, same };
}
