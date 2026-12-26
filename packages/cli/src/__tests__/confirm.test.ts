import { PassThrough } from 'stream';
import { confirm } from '../engine/confirm';

async function ask(answer: string): Promise<{ result: boolean; prompt: string }> {
  const input = new PassThrough();
  const output = new PassThrough();
  let prompt = '';
  output.on('data', (chunk) => (prompt += String(chunk)));
  const pending = confirm('Proceed? [y/n]', { input, output });
  input.write(`${answer}\n`);
  return { result: await pending, prompt };
}

describe('confirm', () => {
  it.each(['y', 'Y', 'yes', ' YES '])('accepts %j as yes', async (answer) => {
    expect((await ask(answer)).result).toBe(true);
  });

  it.each(['n', 'no', '', 'maybe'])('treats %j as no', async (answer) => {
    expect((await ask(answer)).result).toBe(false);
  });

  it('shows the message to the user', async () => {
    expect((await ask('y')).prompt).toContain('Proceed? [y/n]');
  });

  it('answers no when the input ends without an answer', async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const pending = confirm('Proceed? [y/n]', { input, output });
    input.end();
    expect(await pending).toBe(false);
  });
});
