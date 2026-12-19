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
    // An InputLabel beside a Select names nothing on its own: without labelId the combobox is anonymous.
    'select-name': {
      meta: {
        type: 'problem',
        schema: [],
        messages: { name: 'Link Select to its InputLabel with labelId (and the same id), or give it an aria-label.' }
      },
      create(context) {
        const named = new Set(['labelId', 'aria-label', 'aria-labelledby', 'native']);
        return {
          JSXOpeningElement(node) {
            if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'Select') return;
            // MUI hands inputProps to the combobox, so a name given there counts.
            const inInputProps = (attribute) =>
              attribute.name.name === 'inputProps' &&
              attribute.value?.expression?.properties?.some((property) => named.has(property.key?.value));
            const names = (attribute) =>
              attribute.type === 'JSXSpreadAttribute' || named.has(attribute.name.name) || inInputProps(attribute);
            if (!node.attributes.some(names)) context.report({ node, messageId: 'name' });
          }
        };
      }
    },
    'icon-button-name': {
      meta: {
        type: 'problem',
        schema: [],
        messages: { name: 'Give IconButton an accessible name with aria-label, aria-labelledby, or a text Tooltip.' }
      },
      create(context) {
        const nameAttributes = new Set(['aria-label', 'aria-labelledby', 'title']);
        return {
          JSXOpeningElement(node) {
            if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'IconButton') return;
            if (
              node.attributes.some(
                (attribute) =>
                  attribute.type === 'JSXAttribute' &&
                  nameAttributes.has(attribute.name.name) &&
                  attribute.value &&
                  (attribute.value.type !== 'Literal' || String(attribute.value.value).trim().length > 0)
              )
            )
              return;
            const tooltip = node.parent?.parent?.openingElement;
            if (
              tooltip?.name.type === 'JSXIdentifier' &&
              tooltip.name.name === 'Tooltip' &&
              tooltip.attributes.some((attribute) => {
                if (attribute.type !== 'JSXAttribute' || attribute.name.name !== 'title') return false;
                const value =
                  attribute.value?.type === 'JSXExpressionContainer' ? attribute.value.expression : attribute.value;
                return value?.type === 'Literal' && typeof value.value === 'string' && value.value.trim().length > 0;
              })
            )
              return;
            context.report({ node, messageId: 'name' });
          }
        };
      }
    },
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
    'no-deferred-focus': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          deferred:
            'Focus moved on a timer races the render: after a dialog closes use useFocusAfterClose from @visin/frontend-core, otherwise focus in an effect once the element is there.'
        }
      },
      create(context) {
        const timers = new Set(['requestAnimationFrame', 'setTimeout', 'queueMicrotask']);
        const nameOf = (callee) =>
          callee.type === 'Identifier'
            ? callee.name
            : callee.type === 'MemberExpression' && !callee.computed
              ? callee.property.name
              : undefined;
        return {
          CallExpression(node) {
            const callback = node.arguments[0];
            if (!timers.has(nameOf(node.callee)) || !callback) return;
            if (callback.type !== 'ArrowFunctionExpression' && callback.type !== 'FunctionExpression') return;
            if (/\??\.focus\(/.test(context.sourceCode.getText(callback))) {
              context.report({ node, messageId: 'deferred' });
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
    'no-hand-envelope': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          envelope:
            'Hand-built { success } reply: return from a handler(), or use ok() or respond() from @visin/backend-core; refuse with an HttpError.'
        }
      },
      create(context) {
        const isRes = (node) =>
          (node.type === 'Identifier' && node.name === 'res') ||
          (node.type === 'CallExpression' &&
            node.callee.type === 'MemberExpression' &&
            node.callee.property.name === 'status' &&
            isRes(node.callee.object));
        return {
          CallExpression(node) {
            const callee = node.callee;
            const body = node.arguments[0];
            if (
              callee.type === 'MemberExpression' &&
              callee.property.name === 'json' &&
              isRes(callee.object) &&
              body?.type === 'ObjectExpression' &&
              body.properties.some((property) => property.key?.name === 'success')
            ) {
              context.report({ node, messageId: 'envelope' });
            }
          }
        };
      }
    },
    'no-unchecked-body': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          body: 'Unchecked req.body: give handler() a body schema, or pass it to parsed(), checked() or safeParse. If it is checked elsewhere, disable this line and say where.'
        }
      },
      create(context) {
        // Only where requests are read. Middleware and services are handed what these already checked.
        if (!/[\\/](controllers|routes)[\\/]/.test(context.filename)) return {};
        const checkers = ['parsed', 'checked', 'checkAvatar', 'safeParse'];
        return {
          MemberExpression(node) {
            if (node.object.name !== 'req' || node.property.name !== 'body') return;
            let child = node;
            while (child.parent.type === 'LogicalExpression') child = child.parent;
            const call = child.parent;
            if (call.type === 'CallExpression' && call.arguments.includes(child)) {
              const callee = call.callee;
              if (checkers.includes(callee.type === 'MemberExpression' ? callee.property.name : callee.name)) return;
            }
            context.report({ node, messageId: 'body' });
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
    },
    'no-hand-query-state': {
      meta: {
        type: 'suggestion',
        schema: [],
        messages: {
          chain:
            "A query's loading and error states by hand: use <QueryState query={…}> from @visin/frontend-core, which also keeps data on screen when a refetch fails."
        }
      },
      create(context) {
        // `projects` or `query.list`: the dotted name of a plain member chain, so two mentions of one query compare equal.
        const nameOf = (node) =>
          node?.type === 'Identifier'
            ? node.name
            : node?.type === 'MemberExpression' && !node.computed && node.property?.type === 'Identifier'
              ? (nameOf(node.object) ?? undefined) && `${nameOf(node.object)}.${node.property.name}`
              : undefined;
        const stateOf = (node, states) =>
          node?.type === 'MemberExpression' && !node.computed && states.includes(node.property?.name)
            ? nameOf(node.object)
            : undefined;
        // The left of `a.isLoading || b.isLoading`, or the test itself.
        const first = (node) => (node?.type === 'LogicalExpression' ? first(node.left) : node);
        return {
          // query.isLoading ? <Spinner /> : query.isError ? <Alert /> : …
          ConditionalExpression(node) {
            const query = stateOf(first(node.test), ['isLoading', 'isPending']);
            if (!query || node.alternate?.type !== 'ConditionalExpression') return;
            if (stateOf(first(node.alternate.test), ['isError', 'error']) === query)
              context.report({ node, messageId: 'chain' });
          }
        };
      }
    },
    'no-hand-error-message': {
      meta: {
        type: 'suggestion',
        schema: [],
        messages: {
          message:
            "An error's words by hand: use errorMessage(err, fallback) from the workspace's core lib, which also covers a thrown value that is not an Error."
        }
      },
      create(context) {
        const isError = (type) => type?.type === 'TSTypeReference' && type.typeName?.name === 'Error';
        const messageOf = (node, name) =>
          node?.type === 'MemberExpression' &&
          !node.computed &&
          node.property?.name === 'message' &&
          node.object?.type === 'Identifier' &&
          node.object.name === name;
        return {
          // (err as Error).message
          MemberExpression(node) {
            const object = node.object?.type === 'ParenthesizedExpression' ? node.object.expression : node.object;
            if (
              !node.computed &&
              node.property?.name === 'message' &&
              object?.type === 'TSAsExpression' &&
              isError(object.typeAnnotation)
            )
              context.report({ node, messageId: 'message' });
          },
          // err instanceof Error ? err.message : fallback
          ConditionalExpression(node) {
            const test = node.test;
            if (
              test?.type === 'BinaryExpression' &&
              test.operator === 'instanceof' &&
              test.left?.type === 'Identifier' &&
              test.right?.type === 'Identifier' &&
              test.right.name === 'Error' &&
              messageOf(node.consequent, test.left.name)
            )
              context.report({ node, messageId: 'message' });
          }
        };
      }
    },
    'no-inline-query-key': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          key: 'Query key spelled out: use the factory in src/queries/keys.ts, so a query and its invalidation cannot differ.'
        }
      },
      create(context) {
        const check = (node) => {
          if (!node) return;
          if (node.type === 'ConditionalExpression') {
            check(node.consequent);
            check(node.alternate);
          } else if (node.type === 'TSAsExpression') {
            check(node.expression);
          } else if (node.type === 'ArrayExpression') {
            const [first] = node.elements;
            if (first?.type === 'Literal' && typeof first.value === 'string')
              context.report({ node, messageId: 'key' });
          }
        };
        const named = (node) => node?.name === 'queryKey';
        return {
          Property(node) {
            if (named(node.key)) check(node.value);
          },
          VariableDeclarator(node) {
            if (named(node.id)) check(node.init);
          },
          JSXAttribute(node) {
            if (named(node.name) && node.value?.type === 'JSXExpressionContainer') check(node.value.expression);
          },
          CallExpression(node) {
            const method = node.callee.type === 'MemberExpression' ? node.callee.property.name : undefined;
            if (['setQueryData', 'getQueryData', 'setQueriesData', 'getQueriesData'].includes(method))
              check(node.arguments[0]);
          }
        };
      }
    }
  }
};
