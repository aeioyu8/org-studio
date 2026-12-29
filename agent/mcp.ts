import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { tools } from './tools';

const server = new McpServer({ name: 'orgstudio', version: '1.0.0' });
for (const [name, tool] of Object.entries(tools)) {
  server.registerTool(name, {
    description: tool.description,
    inputSchema: tool.inputSchema,
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, async (args: unknown) => ({
    content: [{ type: 'text' as const, text: JSON.stringify(tool.run(args)) }],
  }));
}
await server.connect(new StdioServerTransport());
