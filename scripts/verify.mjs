// Portable packaging checks: direct file, HTTP root, and a GitHub Pages-style subpath.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = path.join(root, '_verify/shots');
const deployment = await mkdtemp(path.join(os.tmpdir(), 'vitrine-02-'));
let server;
let browser;

try {
  await mkdir(shots, { recursive: true });
  // Only the three runtime files: no source modules, vendor tree, or node_modules.
  for (const mount of ['', 'vitrine-02']) {
    for (const file of ['index.html', 'src/style.css', 'assets/vitrine.js']) {
      const destination = path.join(deployment, mount, file);
      await mkdir(path.dirname(destination), { recursive: true });
      await cp(path.join(root, file), destination);
    }
  }
  await cp(path.join(root, 'serve.mjs'), path.join(deployment, 'serve.mjs'));
  server = spawn(process.execPath, [path.join(deployment, 'serve.mjs'), '0'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const base = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('server startup timeout')), 10000);
    let output = '';
    server.once('error', error => { clearTimeout(timer); reject(error); });
    server.once('exit', code => { clearTimeout(timer); reject(new Error(`server exited: ${code}`)); });
    server.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/http:\/\/127\.0\.0\.1:\d+\//);
      if (match) { clearTimeout(timer); resolve(match[0]); }
    });
    server.stderr.on('data', chunk => process.stderr.write(chunk));
  });

  browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const targets = [
    ['file', pathToFileURL(path.join(deployment, 'vitrine-02/index.html')).href],
    ['http', base],
    ['pages-subpath', `${base}vitrine-02/`],
  ];

  for (const [name, url] of targets) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 880 } });
    if (name === 'file') await context.setOffline(true);
    const page = await context.newPage();
    const errors = [];
    const external = [];
    page.setDefaultTimeout(45000);
    page.on('pageerror', error => errors.push(String(error)));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('requestfailed', request => errors.push(`failed request: ${request.url()}`));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    page.on('request', request => {
      const requestUrl = request.url();
      if (!requestUrl.startsWith('file:') && !requestUrl.startsWith('data:') && !requestUrl.startsWith(base)) external.push(requestUrl);
    });
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => Boolean(window.VITRINE_REALITY));
    await page.evaluate(() => {
      const v = window.VITRINE_REALITY;
      v.setPaused(true);
      v.setMode('gallery');
      v.setCamera('visitor');
      v.loadScenario('untouched');
      v.stepFrames(80, 0.05);
    });
    assert.equal(await page.locator('.rail-list button').count(), 10);
    const untouched = await page.evaluate(() => window.VITRINE_REALITY.getStats());
    assert.equal(untouched.prisms, 0);
    await page.screenshot({ path: path.join(shots, `${name}-01-gallery.png`) });

    await page.evaluate(() => {
      const v = window.VITRINE_REALITY;
      v.setCamera('diorama');
      v.loadScenario('coupled');
      v.stepFrames(180, 0.05);
    });
    const coupled = await page.evaluate(() => window.VITRINE_REALITY.getStats());
    assert.equal(coupled.prisms, 3);
    await page.screenshot({ path: path.join(shots, `${name}-02-coupled.png`) });

    // The same inspection states as the original project's verification.
    for (const [mode, subsystem, tab] of [
      ['cutaway', 'actuator_bay', 'signal'],
      ['exploded', null, null],
      ['ir', 'ir_vision', 'signal'],
      ['gallery', 'hazed_chamber', 'realityGap'],
    ]) {
      await page.evaluate(({ mode, subsystem, tab }) => {
        const v = window.VITRINE_REALITY;
        document.getElementById('insp-close').click();
        v.setMode(mode);
        if (subsystem) v.openSubsystem(subsystem, tab);
        if (subsystem === 'hazed_chamber') { v.setCamera('section'); v.setHaze(0); }
        v.stepFrames(40, 0.05);
      }, { mode, subsystem, tab });
      assert.equal(await page.evaluate(() => window.VITRINE_REALITY.getStats().mode), mode);
      if (subsystem) {
        assert.equal(await page.locator('#inspector').isVisible(), true);
        assert.ok((await page.locator('#insp-body').innerText()).trim().length > 0);
      }
      await page.screenshot({ path: path.join(shots, `${name}-${mode}-${tab ?? 'overview'}.png`) });
    }

    await page.locator('#insp-close').click();
    await page.locator('#btn-ledger').click();
    assert.equal(await page.locator('#ledger-modal').isVisible(), true);
    await page.screenshot({ path: path.join(shots, `${name}-ledger.png`) });
    await page.locator('#ledger-close').click();
    assert.equal(await page.locator('#ledger-modal').isVisible(), false);

    await page.evaluate(() => {
      const v = window.VITRINE_REALITY;
      v.setHaze(0.58);
      v.setMode('gallery');
      v.setCamera('diorama');
      v.loadScenario('untouched');
      v.stepFrames(20, 0.05);
    });
    await page.mouse.click(720, 490);
    await page.evaluate(() => window.VITRINE_REALITY.stepFrames(40, 0.05));
    const afterClick = await page.evaluate(() => window.VITRINE_REALITY.getStats());
    assert.ok(afterClick.prisms >= 1, 'clicking glass should place a puck');
    assert.deepEqual(external, [], `${name}: unexpected external requests`);
    assert.deepEqual(errors, [], `${name}: browser errors`);
    console.log(JSON.stringify({ target: name, passed: true, errors, external, stats: { untouched, coupled, afterClick } }, null, 2));
    await context.close();
  }
} finally {
  if (browser) await browser.close();
  if (server && server.exitCode === null) {
    await new Promise(resolve => {
      server.once('exit', resolve);
      if (!server.kill()) resolve();
    });
  }
  await rm(deployment, { recursive: true, force: true });
}
