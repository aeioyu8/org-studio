# OrgStudio CLI and MCP

Use Node.js 22 and run `npm ci` in a checkout of this repository. Both interfaces use the same local engine as the web board. They work with JSON and have no access to the board's browser storage.

## CLI

Run from the repository root. Use `-s` to keep npm banners out of the output. These shell examples use synthetic data.

```sh
npm run -s cli -- list_templates
npm run -s cli -- create_workspace '{"templateId":"us-enterprise","locale":"zh"}' > board.json
node -e "console.log(JSON.stringify({workspace:require('./board.json'),locale:'zh'}))" | npm run -s cli -- analyze_workspace -
npm run -s cli -- sample_resumes '{"templateId":"us-enterprise"}' > resumes.json
node -e "console.log(JSON.stringify({payload:require('./resumes.json')}))" | npm run -s cli -- validate_resumes -
```

Use the board's backup restore action to open `board.json`. Save your current workspace first because restoring replaces it. The CLI writes one JSON result to stdout. Exit code 0 means success, 2 means the batch failed validation with a report on stdout, and 1 means command or input failure with an error on stderr.

## MCP over stdio

Replace the absolute path with your checkout and restart your MCP client. The client must be able to launch npm.

```json
{
  "mcpServers": {
    "orgstudio": {
      "command": "npm",
      "args": ["--prefix", "/absolute/path/to/org-studio", "run", "-s", "mcp"]
    }
  }
}
```

Call the tools with the same arguments as the CLI. Each returns JSON in a text content block. For example, ask the agent to list templates, create a Japanese enterprise workspace, then compare the baseline and proposal diagnostics.

| Tool | Arguments | Result |
| --- | --- | --- |
| `list_templates` | `{}` | IDs, names and regions |
| `create_workspace` | `templateId`, optional `locale` | v2 workspace with two scenarios |
| `analyze_workspace` | `workspace` (v2 object or backup), optional `scenarioId` and `locale` | Headcount, vacancies, span of control and diagnostics for the selected or active scenario |
| `sample_resumes` | `templateId` | Example batch for the resume skill |
| `validate_resumes` | `payload` (resume batch), optional `people` (workspace people map) | Validity, errors and duplicate status in input order |

Supported locales are `en` (default), `zh` and `ja`. Analysis uses built-in template IDs. Pass JSON objects directly. The server accepts no file paths and opens no network port. The MCP client may forward data to a model provider. Review its settings before sharing data and use stdin for sensitive CLI input.
