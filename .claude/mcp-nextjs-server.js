#!/usr/bin/env node

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const fs = require('fs');
const path = require('path');

const server = new Server({
  name: 'nextjs-analyzer',
  version: '1.0.0',
}, {
  capabilities: {
    tools: {},
    resources: {}
  }
});

// Tool to analyze Next.js app structure
server.setRequestHandler('tools/list', async () => {
  return {
    tools: [
      {
        name: 'analyze_nextjs_routes',
        description: 'Analyze Next.js app directory structure and API routes',
        inputSchema: {
          type: 'object',
          properties: {
            appDir: {
              type: 'string',
              description: 'Path to Next.js app directory',
              default: './app'
            }
          }
        }
      },
      {
        name: 'get_component_info',
        description: 'Get information about Next.js components',
        inputSchema: {
          type: 'object',
          properties: {
            componentPath: {
              type: 'string',
              description: 'Path to component file'
            }
          },
          required: ['componentPath']
        }
      }
    ]
  };
});

// Analyze Next.js routes
server.setRequestHandler('tools/call', async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'analyze_nextjs_routes') {
    const appDir = args.appDir || './app';
    const routes = analyzeRoutes(appDir);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(routes, null, 2)
        }
      ]
    };
  }

  if (name === 'get_component_info') {
    const componentInfo = getComponentInfo(args.componentPath);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(componentInfo, null, 2)
        }
      ]
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

function analyzeRoutes(appDir) {
  const routes = {
    pages: [],
    api: [],
    components: []
  };

  try {
    if (fs.existsSync(appDir)) {
      walkDirectory(appDir, '', routes);
    }
  } catch (error) {
    console.error('Error analyzing routes:', error);
  }

  return routes;
}

function walkDirectory(dir, route, routes) {
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (item.startsWith('(') && item.endsWith(')')) {
        // Route group - don't affect URL
        walkDirectory(fullPath, route, routes);
      } else {
        // Regular directory
        walkDirectory(fullPath, path.join(route, item), routes);
      }
    } else if (stat.isFile()) {
      const ext = path.extname(item);
      const basename = path.basename(item, ext);

      if (ext === '.tsx' || ext === '.ts' || ext === '.jsx' || ext === '.js') {
        if (basename === 'page') {
          routes.pages.push({
            route: route || '/',
            file: fullPath,
            type: 'page'
          });
        } else if (basename === 'route') {
          routes.api.push({
            route: path.join('/api', route),
            file: fullPath,
            type: 'api'
          });
        } else if (basename === 'layout') {
          routes.pages.push({
            route: route || '/',
            file: fullPath,
            type: 'layout'
          });
        } else {
          routes.components.push({
            name: basename,
            file: fullPath,
            type: 'component'
          });
        }
      }
    }
  }
}

function getComponentInfo(componentPath) {
  try {
    const content = fs.readFileSync(componentPath, 'utf8');
    const info = {
      path: componentPath,
      size: content.length,
      lines: content.split('\n').length,
      exports: [],
      imports: []
    };

    // Simple regex to find exports and imports
    const exportMatches = content.match(/export\s+(default\s+)?(\w+|\{[^}]+\})/g) || [];
    const importMatches = content.match(/import\s+[^;]+from\s+['"][^'"]+['"]/g) || [];

    info.exports = exportMatches;
    info.imports = importMatches;

    return info;
  } catch (error) {
    return { error: error.message };
  }
}

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

if (require.main === module) {
  main().catch(console.error);
}