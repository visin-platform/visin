/**
 * Visin's own lint rules: the CLAUDE.md conventions a machine can check, so they hold without anyone (person or
 * agent) having to remember them. Each workspace's .oxlintrc.json turns on the rules that apply to it.
 */
const color = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$|(?:^|\s)#[0-9a-fA-F]{6}\b|\b(?:rgba?|hsla?)\(/;
const templateColor = /(?:^|\s)#[0-9a-fA-F]{6}\b|\b(?:rgba?|hsla?)\(/;

// Results are discovered from the data (taxonomy/discover.ts), so application code never names a condition or a class.
// Only names that cannot be an ordinary word in the UI are listed; 'person' or 'road' would be too noisy.
const conditionName = /^(?:day|night|dusk|dawn|twilight)_[a-z_]+$/;
const className = new Set([
  'vehicle',
  'pedestrian',
  'cyclist',
  'truck',
  'motorcycle',
  'bicycle',
  'traffic_sign',
  'traffic_light',
  'vegetation',
  'sidewalk'
]);

const isTypePosition = (node) => node.parent?.type === 'TSLiteralType';

export default {
  meta: { name: 'visin' },
  rules: {
    'no-color-literals': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          color: 'Colour literal: use a theme palette path, a @visin/frontend-core token, or useChartColors().'
        }
      },
      create(context) {
        return {
          Literal(node) {
            if (typeof node.value === 'string' && color.test(node.value)) context.report({ node, messageId: 'color' });
          },
          TemplateElement(node) {
            if (templateColor.test(node.value.raw)) context.report({ node, messageId: 'color' });
          }
        };
      }
    },
    'no-taxonomy-literals': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          taxonomy:
            "Literal condition or class name '{{name}}': results are open blobs; read names from the discovered taxonomy."
        }
      },
      create(context) {
        return {
          Literal(node) {
            if (typeof node.value !== 'string' || isTypePosition(node)) return;
            if (conditionName.test(node.value) || className.has(node.value)) {
              context.report({ node, messageId: 'taxonomy', data: { name: node.value } });
            }
          }
        };
      }
    },
    'no-mui-alpha': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          alpha: "MUI's alpha() cannot parse a CSS variable: use theme.alpha or tint from @visin/frontend-core."
        }
      },
      create(context) {
        return {
          ImportDeclaration(node) {
            if (typeof node.source.value !== 'string' || !node.source.value.startsWith('@mui/')) return;
            for (const specifier of node.specifiers) {
              if (specifier.type === 'ImportSpecifier' && specifier.imported.name === 'alpha') {
                context.report({ node: specifier, messageId: 'alpha' });
              }
            }
          }
        };
      }
    },
    'no-theme-palette': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          palette: 'theme.palette holds the light values in both schemes: use livePalette(theme).'
        }
      },
      create(context) {
        return {
          MemberExpression(node) {
            if (
              !node.computed &&
              node.object.type === 'Identifier' &&
              node.object.name === 'theme' &&
              node.property.type === 'Identifier' &&
              node.property.name === 'palette'
            ) {
              context.report({ node, messageId: 'palette' });
            }
          }
        };
      }
    },
    'no-bare-fetch': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          fetch:
            'Bare fetch(): call peers through fetchWithTimeout from @visin/backend-core, so a stalled peer cannot hang the caller.'
        }
      },
      create(context) {
        return {
          CallExpression(node) {
            const callee = node.callee;
            const bare = callee.type === 'Identifier' && callee.name === 'fetch';
            const global =
              callee.type === 'MemberExpression' &&
              !callee.computed &&
              callee.object.type === 'Identifier' &&
              ['globalThis', 'global'].includes(callee.object.name) &&
              callee.property.type === 'Identifier' &&
              callee.property.name === 'fetch';
            if (bare || global) context.report({ node, messageId: 'fetch' });
          }
        };
      }
    }
  }
};
