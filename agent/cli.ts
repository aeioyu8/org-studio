import { readFileSync } from 'node:fs';
import { tools } from './tools';

const [command, input, ...extra] = process.argv.slice(2);
if (!command || command === '--help') {
  console.log('npm run -s cli -- COMMAND [JSON | - for stdin]');
  for (const [name, tool] of Object.entries(tools)) console.log(name, tool.description);
} else {
  try {
    if (!Object.hasOwn(tools, command) || extra.length) throw new Error('Invalid command or arguments. See --help.');
    const args = JSON.parse(input === '-' ? readFileSync(0, 'utf8') : input ?? '{}');
    const result = tools[command as keyof typeof tools].run(args);
    console.log(JSON.stringify(result));
    if (command === 'validate_resumes' && !(result as { valid: boolean }).valid) process.exitCode = 2;
  } catch (error) {
    console.error(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
    process.exitCode = 1;
  }
}
