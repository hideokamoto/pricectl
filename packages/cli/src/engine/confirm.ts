import * as readline from 'readline';

export interface ConfirmStreams {
  input?: NodeJS.ReadableStream;
  output?: NodeJS.WritableStream;
}

/**
 * Ask a yes/no question on the terminal.
 * Resolves true only for "y" or "yes" (case-insensitive); anything else, or end of input, is no.
 */
export function confirm(message: string, streams: ConfirmStreams = {}): Promise<boolean> {
  const rl = readline.createInterface({
    input: streams.input ?? process.stdin,
    output: streams.output ?? process.stdout,
  });
  return new Promise((resolve) => {
    let answered = false;
    rl.question(`${message} `, (answer) => {
      answered = true;
      rl.close();
      resolve(['y', 'yes'].includes(answer.trim().toLowerCase()));
    });
    rl.on('close', () => {
      if (!answered) resolve(false);
    });
  });
}
