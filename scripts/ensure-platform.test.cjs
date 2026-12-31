const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ensurePlatform } = require('./ensure-platform.cjs');

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'DailyPlan thử '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (file, text = 'binary') => {
    const full = path.join(root, 'node_modules', file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, text, { mode: 0o755 });
  };
  function repair(platform, stage) {
    const win = platform === 'win32';
    if (stage === 'tools') {
      write('electron/package.json', '{"version":"43.8.6"}');
      for (const tool of ['tsx', 'tsc', 'vite', 'electron', 'electron-builder']) write('.bin/' + tool + (win ? '.cmd' : ''));
    } else {
      const binary = win ? 'electron.exe' : 'electron';
      write('electron/dist/version', '43.8.6');
      write('electron/dist/' + binary);
      write('electron/path.txt', binary);
    }
  }
  return { root, repair, write };
}

test('Windows and Ubuntu check all launchers and the selected Electron path on each switch', t => {
  const { root, repair } = fixture(t);
  for (const platform of ['win32', 'linux', 'win32']) {
    const calls = [];
    ensurePlatform(root, platform, stage => { calls.push(stage); repair(platform, stage); });
    assert.equal(calls.at(-1), 'electron');
    ensurePlatform(root, platform, assert.fail);
  }
});

test('missing launcher and Electron both repaired, with another check after npm', t => {
  const { root, repair } = fixture(t);
  const calls = [];
  ensurePlatform(root, 'win32', stage => { calls.push(stage); repair('win32', stage); });
  assert.deepEqual(calls, ['tools', 'electron']);
});

test('installer which already restores Electron does not trigger another download', t => {
  const { root, repair } = fixture(t);
  const calls = [];
  ensurePlatform(root, 'linux', stage => {
    calls.push(stage);
    repair('linux', 'tools');
    repair('linux', 'electron');
  });
  assert.deepEqual(calls, ['tools']);
});

test('wrong Electron version, failed offline repair and incomplete repair stop the build', t => {
  const { root, repair, write } = fixture(t);
  repair('win32', 'tools');
  repair('win32', 'electron');
  write('electron/dist/version', '1.0.0');
  assert.throws(() => ensurePlatform(root, 'win32', () => { throw Error('offline'); }), /version[\s\S]*offline/);
  write('.bin/tsx.cmd', '');
  assert.throws(() => ensurePlatform(root, 'win32', () => {}), /tsx\.cmd/);
});
