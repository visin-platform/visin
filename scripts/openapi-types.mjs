#!/usr/bin/env node
/**
 * Types for the consumers of an API spec, written from its `docs/openapi.yml`.
 *
 *   npm run openapi:types          # write them
 *   npm run openapi:types:check    # fail if a committed copy is stale
 *
 * The output is committed: a front's Docker build sees only its own directory, so it cannot read a service's spec.
 *
 * It writes `components['schemas']`, the part the fronts read, as text. It needs no TypeScript of its own, so it
 * keeps working whatever version the repo is on. The rules follow what the fronts were built against:
 *
 * - A property is optional unless the spec lists it as `required` or gives it a `default` (the service fills it in).
 *   Tighten the spec before replacing a hand-written type with a generated one.
 * - `type: object` with nothing listed means any object (`Record<string, unknown>`), not an empty one.
 * - A discriminator's mapping narrows the tagged property of each schema it names.
 * - A keyword it does not know is a failure, not a silent `unknown`: extend `typeOf` when a spec needs one.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle, createConfig, parseYaml } from '@redocly/openapi-core';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const TARGETS = [
  {
    spec: 'apps/backend/vision-service/docs/openapi.yml',
    out: 'apps/frontend/vision-front/src/types/generated/visionApi.d.ts'
  },
  {
    spec: 'apps/backend/vision-service/docs/openapi.yml',
    out: 'apps/frontend/shell-front/src/types/generated/visionApi.d.ts'
  },
  {
    spec: 'apps/backend/label-service/docs/openapi.yml',
    out: 'apps/frontend/label-front/src/types/generated/labelApi.d.ts'
  }
];

const SCHEMA_REF = '#/components/schemas/';
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
// Keywords that say nothing about a value's TypeScript type.
const IGNORED = new Set([
  'title',
  'description',
  'example',
  'examples',
  'format',
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
  'minLength',
  'maxLength',
  'pattern',
  'minItems',
  'maxItems',
  'uniqueItems',
  'minProperties',
  'maxProperties',
  'propertyNames',
  'readOnly',
  'writeOnly',
  'deprecated',
  'default',
  'externalDocs',
  'xml',
  'discriminator',
  'contentMediaType',
  'contentEncoding'
]);

const key = (name) => (IDENTIFIER.test(name) ? name : JSON.stringify(name));
const pad = (depth) => '    '.repeat(depth);
const literal = (value) => (value === null ? 'null' : JSON.stringify(value));

/** A union or intersection needs parentheses before `[]` or inside another one: `({ a } | { b })[]`. */
const grouped = (type) => {
  let depth = 0;
  for (let i = 0; i < type.length; i++) {
    const char = type[i];
    if ('{[(<'.includes(char)) depth++;
    else if ('}])>'.includes(char)) depth--;
    // Skip a string literal whole: it may hold a `|` or a brace.
    else if (char === '"') i += type.slice(i).match(/^"(?:[^"\\]|\\.)*"/)[0].length - 1;
    else if (depth === 0 && (char === '|' || char === '&')) return `(${type})`;
  }
  return type;
};

const comment = (schema, depth) => {
  const text = typeof schema === 'object' && schema !== null ? schema.description : undefined;
  if (!text) return '';
  const lines = text.trim().replaceAll('*/', '*\\/').split('\n');
  if (lines.length === 1) return `${pad(depth)}/** @description ${lines[0]} */\n`;
  return `${pad(depth)}/**\n${pad(depth)} * @description ${lines.join(`\n${pad(depth)} * `)}\n${pad(depth)} */\n`;
};

/**
 * Which schemas a discriminator names, and the tag each one carries:
 * `{ HubModelReference: { provider: ['hf'] } }`.
 */
function discriminatorTags(schemas) {
  const tags = {};
  for (const schema of Object.values(schemas)) {
    const mapping = schema?.discriminator?.mapping;
    if (!mapping) continue;
    const property = schema.discriminator.propertyName;
    for (const [tag, ref] of Object.entries(mapping)) {
      if (!ref.startsWith(SCHEMA_REF)) throw new Error(`discriminator mapping ${ref} is not a component schema`);
      const name = ref.slice(SCHEMA_REF.length);
      ((tags[name] ??= {})[property] ??= []).push(tag);
    }
  }
  return tags;
}

/**
 * The TypeScript type of one schema, written at `depth` levels of indentation.
 * `tags` narrows properties a discriminator maps (only for a named schema).
 */
function typeOf(schema, depth, where, tags = {}) {
  if (schema === true || schema === undefined) return 'unknown';
  if (schema === false) return 'never';
  for (const keyword of Object.keys(schema)) {
    if (keyword.startsWith('x-') || IGNORED.has(keyword)) continue;
    if (!KNOWN.has(keyword))
      throw new Error(`${where}: "${keyword}" is not handled; add it to scripts/openapi-types.mjs`);
  }

  if (schema.$ref) {
    if (!schema.$ref.startsWith(SCHEMA_REF)) throw new Error(`${where}: $ref ${schema.$ref} is not a component schema`);
    return `components["schemas"][${JSON.stringify(schema.$ref.slice(SCHEMA_REF.length))}]`;
  }

  const parts = [];
  if ('const' in schema) parts.push(literal(schema.const));
  else if (schema.enum) parts.push(schema.enum.map(literal).join(' | '));
  else parts.push(...ownTypes(schema, depth, where, tags));

  for (const keyword of ['oneOf', 'anyOf']) {
    if (!schema[keyword]) continue;
    const union = schema[keyword].map((member, i) => typeOf(member, depth, `${where}.${keyword}[${i}]`)).join(' | ');
    parts.push(parts.length ? `(${union})` : union);
  }
  if (schema.allOf) {
    parts.push(...schema.allOf.map((member, i) => grouped(typeOf(member, depth, `${where}.allOf[${i}]`))));
  }

  let type = parts.length === 0 ? 'unknown' : parts.length === 1 ? parts[0] : parts.map(grouped).join(' & ');
  if (schema.nullable && type !== 'unknown') type = `${type} | null`;
  return type;
}

/** What `type` (or, without one, `properties` or `items`) says. Empty when the schema only composes others. */
function ownTypes(schema, depth, where, tags) {
  let types = schema.type === undefined ? [] : [schema.type].flat();
  if (types.length === 0) {
    if (schema.properties || schema.additionalProperties !== undefined) types = ['object'];
    else if (schema.items !== undefined || schema.prefixItems) types = ['array'];
    else return [];
  }
  const written = types.map((type) => {
    switch (type) {
      case 'string':
        return 'string';
      case 'number':
      case 'integer':
        return 'number';
      case 'boolean':
        return 'boolean';
      case 'null':
        return 'null';
      case 'array':
        return arrayOf(schema, depth, where);
      case 'object':
        return objectOf(schema, depth, where, tags);
      default:
        throw new Error(`${where}: type "${type}" is not handled`);
    }
  });
  return [written.join(' | ')];
}

function arrayOf(schema, depth, where) {
  if (schema.prefixItems) {
    const fixed = schema.prefixItems.map((item, i) => typeOf(item, depth, `${where}.prefixItems[${i}]`));
    if (schema.items !== false && schema.items !== undefined) {
      fixed.push(`...${grouped(typeOf(schema.items, depth, `${where}.items`))}[]`);
    }
    return `[${fixed.join(', ')}]`;
  }
  return `${grouped(typeOf(schema.items, depth, `${where}.items`))}[]`;
}

function objectOf(schema, depth, where, tags) {
  const properties = schema.properties ?? {};
  const extra = schema.additionalProperties;
  if (Object.keys(properties).length === 0 && (extra === undefined || extra === true)) {
    return 'Record<string, unknown>';
  }
  const required = new Set(schema.required ?? []);
  const lines = [];
  for (const [name, property] of Object.entries(properties)) {
    const tag = tags[name];
    const type = tag ? tag.map(literal).join(' | ') : typeOf(property, depth + 1, `${where}.${name}`);
    const present = tag || required.has(name) || (typeof property === 'object' && property.default !== undefined);
    lines.push(`${comment(property, depth + 1)}${pad(depth + 1)}${key(name)}${present ? '' : '?'}: ${type};`);
  }
  const object = (members) => `{\n${members.join('\n')}\n${pad(depth)}}`;
  if (extra === undefined || extra === false) return object(lines);
  const index = `${pad(depth + 1)}[key: string]: ${extra === true ? 'unknown' : typeOf(extra, depth + 1, `${where}.*`)};`;
  // Apart, so a named property need not fit the index signature's type.
  return lines.length ? `${object(lines)} & ${object([index])}` : object([index]);
}

const KNOWN = new Set([
  '$ref',
  'type',
  'const',
  'enum',
  'nullable',
  'properties',
  'required',
  'additionalProperties',
  'items',
  'prefixItems',
  'oneOf',
  'anyOf',
  'allOf'
]);

/** The component schemas a part of the document refers to, leaving out what sits under `parameters`. */
function schemaRefs(node, found = new Set()) {
  if (Array.isArray(node)) node.forEach((item) => schemaRefs(item, found));
  else if (node && typeof node === 'object') {
    for (const [field, value] of Object.entries(node)) {
      if (field === '$ref' && typeof value === 'string' && value.startsWith(SCHEMA_REF)) {
        found.add(value.slice(SCHEMA_REF.length));
      } else if (field !== 'parameters') schemaRefs(value, found);
    }
  }
  return found;
}

/**
 * The spec's own schemas, the bodies and responses its operations use, and what those refer to. The bundle also
 * adds the pieces behind query parameters, under names it makes up (`limit-2`); no front reads those.
 */
function keptSchemas(spec, document) {
  const schemas = document.components.schemas;
  const own = Object.keys(parseYaml(readFileSync(join(ROOT, spec), 'utf8')).components?.schemas ?? {});
  const kept = new Set([...own, ...schemaRefs({ ...document, components: { ...document.components, schemas: {} } })]);
  const pending = [...kept];
  while (pending.length) {
    for (const name of schemaRefs(schemas[pending.pop()])) {
      if (kept.has(name)) continue;
      kept.add(name);
      pending.push(name);
    }
  }
  return Object.keys(schemas).filter((name) => kept.has(name));
}

async function write(spec) {
  // Bundled first: the specs point into generated request-schema files, which this pulls into the components.
  const config = await createConfig({});
  const { bundle: result } = await bundle({ ref: join(ROOT, spec), config, dereference: false });
  const schemas = result.parsed.components?.schemas ?? {};
  const tags = discriminatorTags(schemas);
  const body = keptSchemas(spec, result.parsed)
    .map((name) => `${comment(schemas[name], 2)}${pad(2)}${key(name)}: ${typeOf(schemas[name], 2, name, tags[name])};`)
    .join('\n');
  return [
    `// Generated from ${spec} by scripts/openapi-types.mjs. Do not edit: run \`npm run openapi:types\`.`,
    '',
    'export interface components {',
    `${pad(1)}schemas: {`,
    body,
    `${pad(1)}};`,
    '}',
    ''
  ].join('\n');
}

const check = process.argv.includes('--check');
const written = new Map();
for (const { spec, out } of TARGETS) {
  if (!written.has(spec)) written.set(spec, await write(spec));
  const content = written.get(spec);
  const target = join(ROOT, out);
  if (!check) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
    console.log(`  wrote ${out}`);
  } else if (existsSync(target) && readFileSync(target, 'utf8') === content) {
    console.log(`  ${out}: up to date`);
  } else {
    console.error(`  ${out} is stale; run npm run openapi:types`);
    process.exitCode = 1;
  }
}
