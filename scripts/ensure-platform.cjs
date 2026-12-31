const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function inspect(root, platform = process.platform) {
  const win = platform === 'win32';
  if (!win && platform !== 'linux') throw new Error('DailyPlan hỗ trợ Windows và Linux.');
  const modules = path.join(root, 'node_modules');
  const electron = path.join(modules, 'electron');
  const name = win ? 'electron.exe' : 'electron';
  const binary = path.join(electron, 'dist', name);
  const expected = path.join(electron, 'path.txt');
  const version = path.join(electron, 'dist', 'version');
  const issues = { tools: [], electron: [] };
  const executable = file => {
    try {
      fs.accessSync(file, fs.constants.R_OK | (win ? 0 : fs.constants.X_OK));
      return fs.statSync(file).isFile() && fs.statSync(file).size > 0;
    } catch { return false; }
  };
  const read = file => {
    try { return fs.readFileSync(file, 'utf8').trim(); } catch { return ''; }
  };
  for (const tool of ['tsx', 'tsc', 'vite', 'electron', 'electron-builder']) {
    const file = path.join(modules, '.bin', tool + (win ? '.cmd' : ''));
    if (!executable(file)) issues.tools.push(file);
  }
  if (!executable(binary)) issues.electron.push(binary);
  if (read(expected) !== name) issues.electron.push(expected);
  const pkg = path.join(electron, 'package.json');
  if (!read(pkg)) issues.tools.push(pkg);
  else if (read(version).replace(/^v/, '') !== JSON.parse(read(pkg)).version) issues.electron.push(version);
  return issues;
}

function ensurePlatform(root, platform, repair) {
  const check = () => inspect(root, platform);
  const errors = [];
  for (const stage of ['tools', 'electron']) {
    if (!check()[stage].length) continue;
    console.log('[DailyPlan] Chuẩn hóa ' + stage + ' cho ' + platform);
    try { repair(stage); } catch (error) { errors.push(error.message); }
  }
  const missing = Object.values(check()).flat();
  if (missing.length) throw new Error(['Chưa sửa được môi trường ' + platform, ...missing, ...errors].join('\n'));
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const options = { cwd: root, stdio: 'inherit', windowsHide: true };
  try {
    ensurePlatform(root, process.platform, stage => {
      if (stage === 'electron') {
        execFileSync(process.execPath, [path.join(root, 'node_modules/electron/install.js')], options);
      } else {
        if (!process.env.npm_execpath) throw new Error('Chạy qua npm test hoặc npm run build để tự sửa.');
        execFileSync(process.execPath, [process.env.npm_execpath, 'install', '--no-audit', '--no-fund', '--prefer-offline'], options);
      }
    });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { inspect, ensurePlatform };
