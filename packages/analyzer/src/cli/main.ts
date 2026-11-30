import { runCli } from './run-cli.ts';

// The only place that touches the process: everything else receives its
// output channels as parameters, so it can be tested without spawning.
process.exitCode = runCli(process.argv.slice(2), {
  writeOut: (line) => {
    console.log(line);
  },
  writeError: (line) => {
    console.error(line);
  },
  cwd: process.cwd(),
});
