/**
 * Renders the videos from film.html, one exact frame at a time.
 *   node render.mjs film | intro-en | intro-ur        full render
 *   node render.mjs film --stills 1,5,17              test frames into .work/stills
 * Needs ffmpeg, Playwright's Chromium, `npm ci` in frontend/ and the captures from capture.mjs.
 */
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = fileURLToPath(new URL('.', import.meta.url));
const pub = join(here, '../../frontend/public');
const work = join(here, '.work');
const [cut, flag, times] = process.argv.slice(2);
const T = JSON.parse(readFileSync(join(here, 'timeline.json'), 'utf8'));
const C = T.cuts[cut];
if (!C) throw new Error('cut must be one of: ' + Object.keys(T.cuts).join(', '));

const roots = { '/cap/': join(work, 'cap'), '/covers/': join(pub, 'assets/projects'), '/certs/': join(pub, 'assets/certificates'), '/fonts/': join(here, '../../frontend/node_modules/@fontsource-variable/archivo/files') };
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(req.url.split('?')[0]));
  const root = Object.keys(roots).find((r) => path.startsWith(r));
  const file = root ? join(roots[root], path.slice(root.length)) : join(here, path);
  if (!existsSync(file)) return res.writeHead(404).end();
  return res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}/film.html?cut=${cut}`;

const intro = cut !== 'film';
const [w, h] = intro ? [1280, 720] : [1920, 1080];
const browser = await chromium.launch();
const open = async () => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => { throw e; });
  await page.goto(base);
  await page.waitForFunction('window.ready === true');
  return page;
};
const shot = async (page, t, quality = 95) => {
  await page.evaluate((s) => window.seek(s), t);
  return page.screenshot({ type: 'jpeg', quality });
};

if (flag === '--stills') {
  mkdirSync(join(work, 'stills'), { recursive: true });
  const page = await open();
  for (const t of times.split(',')) writeFileSync(join(work, 'stills', `${cut}-${t}.jpg`), await shot(page, Number(t)));
} else {
  // Split the frames between a few pages, encode each part, then join them.
  const total = Math.round(C.duration * T.fps);
  const parts = 3;
  const files = await Promise.all(Array.from({ length: parts }, async (_, i) => {
    const file = join(work, `${cut}-${i}.mkv`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(T.fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const page = await open();
    for (let f = Math.round((total * i) / parts); f < Math.round((total * (i + 1)) / parts); f += 1) {
      if (!ff.stdin.write(await shot(page, f / T.fps))) await new Promise((r) => { ff.stdin.once('drain', r); });
    }
    ff.stdin.end();
    await new Promise((r) => { ff.on('close', r); });
    return file;
  }));
  writeFileSync(join(work, `${cut}.txt`), files.map((f) => `file '${f}'`).join('\n'));

  const end = C.duration;
  // Voice-over: the music sits low and dips further while someone is speaking.
  const audio = intro
    ? `[1:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${T.lead * 1000}:all=1,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,apad,atrim=0:${end},asplit[v][key];[2:a]aresample=48000,volume=0.34,atrim=0:${end},afade=t=in:d=0.4,afade=t=out:st=${end - 2.4}:d=2.4[m];[m][key]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=500[d];[v][d]amix=inputs=2:normalize=0,alimiter=limit=0.89[a]`
    : `[1:a]aresample=48000,loudnorm=I=-15:TP=-1.5:LRA=14,aresample=48000,atrim=0:${end},afade=t=out:st=${end - 1.2}:d=1.2[a]`;
  mkdirSync(join(pub, 'video'), { recursive: true });
  const target = intro ? join(pub, 'video', `${cut.replace('intro', 'intro-v2')}.mp4`) : join(work, 'website-film.mp4');
  const inputs = [C.voice, C.music].filter(Boolean).flatMap((f) => ['-i', join(here, f)]);
  const res = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(work, `${cut}.txt`), ...inputs, '-filter_complex', audio, '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', intro ? '24' : '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-t', String(end), '-movflags', '+faststart', target], { stdio: 'inherit' });
  if (res.status) process.exit(res.status);

  if (intro) {
    const ts = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
    const cues = C.captions.map(([a, b, text], i) => `${i + 1}\n${ts(a + T.lead)} --> ${ts(b + T.lead)}\n${text}`);
    writeFileSync(target.replace('.mp4', '.en.vtt'), `WEBVTT\n\n${cues.join('\n\n')}\n`);
    if (cut === 'intro-en') writeFileSync(join(pub, 'video/intro-v2-poster.jpg'), await shot(await open(), 3.4, 86));
  }
  console.log('wrote', target);
}
await browser.close();
server.close();
