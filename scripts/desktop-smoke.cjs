/* Run with the project's Electron binary after npm run build. Only the temporary profile is used. */
const { app, session, dialog, Notification, powerMonitor } = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const { setTimeout: delay } = require('node:timers/promises');

const extended = process.argv.includes('--extended');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dailyplan-desktop-'));
const profile = path.join(root, 'DailyPlan_V2_App');
const db = path.join(profile, 'dailyplan_v2_grid_data.json');
fs.mkdirSync(profile);
app.setPath('appData', root);
app.setPath('userData', profile);
app.setPath('sessionData', profile);
// This harness imports main after ready, so apply its locale before Chromium starts.
app.commandLine.appendSwitch('lang', 'vi');
delete process.env.VITE_DEV_SERVER_URL;
const errors = [];
const ready = once(app, 'browser-window-created');
setTimeout(() => { console.error('Desktop test timed out'); app.exit(1); }, extended ? 200000 : 90000);

async function run() {
  // Read only the bundled sample fixtures. No personal plan is copied into the test.
  require('tsx/cjs');
  const { DEFAULT_AREAS, DEFAULT_CATEGORIES, DEFAULT_SCHEDULES } = require('../src/utils/defaults.ts');
  const schedules = DEFAULT_SCHEDULES.map(s => ({ ...s, endWeek: 53 }));
  const subjectFields = { practiceTeacher: 'GV thực hành', absentCount: 2, totalSessions: 11 };
  schedules[0].subjects = schedules[0].subjects.map((s, i) => i === 0 ? { ...s, ...subjectFields } : s);
  fs.writeFileSync(db, JSON.stringify({
    areas: DEFAULT_AREAS, categories: DEFAULT_CATEGORIES, schedules, tasks: [],
    appearanceSettings: { notificationSettings: { enabled: false, minimizeToTray: false } },
  }));
  await app.whenReady();
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['https://*/*', 'http://*/*'] }, (_, cb) => cb({ cancel: true }));
  assert.equal(app.getPath('appData'), root);
  app.on('browser-window-created', (_, win) => {
    win.webContents.setAudioMuted(true);
    win.setFocusable(false);
    win.setOpacity(0);
    win.showInactive();
    win.webContents.on('preload-error', (_, __, error) => errors.push(String(error)));
    win.webContents.on('console-message', details => {
      if (details.level === 'error' && !details.message.includes('ERR_BLOCKED_BY_CLIENT')) errors.push(details.message);
    });
  });
  const unpacked = process.platform === 'linux' ? 'linux-unpacked' : 'win-unpacked';
  const packageDir = process.argv.includes('--packaged') ?
    path.resolve(process.env.DAILYPLAN_PACKAGE_DIR || path.resolve(__dirname, '../release', unpacked), 'resources/app.asar') : path.resolve(__dirname, '..');
  const main = path.join(packageDir, 'dist-electron', 'main.js');
  assert.ok(fs.existsSync(main));
  if (process.argv.includes('--packaged')) {
    assert.deepEqual(fs.readdirSync(path.dirname(main)).sort(), ['main.js', 'overlayPreload.cjs', 'preload.cjs']);
    const version = require(path.resolve(__dirname, '../package.json')).version;
    assert.equal(JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8')).version, version);
    for (const file of ['dist-electron/main.js', 'dist-electron/overlayPreload.cjs', 'dist-electron/preload.cjs', 'dist/index.html']) {
      assert.ok(fs.readFileSync(path.join(packageDir, file)).equals(fs.readFileSync(path.resolve(__dirname, '..', file))),
        'Package differs from the current build: ' + file);
    }
    console.log('Testing packaged app.asar', packageDir, version);
  }
  const started = performance.now();
  let fileWrites = 0;
  const replace = fs.renameSync;
  fs.renameSync = (from, dest) => {
    if (dest === db) fileWrites++;
    return replace(from, dest);
  };
  await import(require('node:url').pathToFileURL(main).href);
  const [, win] = await ready;
  assert.equal(app.getPath('userData'), profile);
  const web = win.webContents;
  web.setBackgroundThrottling(false);
  web.debugger.attach();
  await web.debugger.sendCommand('Emulation.setFocusEmulationEnabled', { enabled: true });
  assert.equal(web.getLastWebPreferences().sandbox, true);
  const js = source => web.executeJavaScript(source);
  const read = () => JSON.parse(fs.readFileSync(db, 'utf8'));
  async function until(label, check) {
    for (let i = 0; i < 100; i++) {
      if (await check()) return;
      await delay(60);
    }
    throw new Error('Timeout at ' + label + ' ' + JSON.stringify(errors));
  }
  if (web.isLoadingMainFrame()) await once(web, 'did-finish-load');
  await until('preload and grid', () => js('Boolean(window.api?.getFullBackup && document.querySelector(".cell-input-title"))'));
  await until('sample subjects', () => js('document.querySelectorAll(".input-schedule-locked").length >= 4'));
  console.log('First editable grid (ms)', Math.round(performance.now() - started));
  if (process.argv.includes('--startup-only')) return app.exit(0);
  const input = 'input[data-day-type="mon"][data-slot-index="8"][data-col-key="title"]';
  const enter = (selector, value, key) => js(`(async () => {
    const el = document.querySelector(` + JSON.stringify(selector) + `);
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ` + JSON.stringify(value) + `);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 10));
    el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: ` + JSON.stringify(key) + ` }));
  })()`);
  const focusClass = 'document.querySelector(".input-schedule-locked")';
  const actionVisible = () => js(focusClass + '.closest(".cell-title-inner").querySelector(".btn-schedule-override-trigger").checkVisibility()');
  assert.ok(!await actionVisible());
  await js(focusClass + '.focus()');
  assert.ok(await actionVisible());
  await js('document.querySelector(' + JSON.stringify(input) + ').focus()');
  await until('class action hides when another row is selected', async () => !await actionVisible());
  const longName = 'Thử nhập nhanh ' + 'Kế hoạch thực hành nhóm '.repeat(4) + 'HẾT DÒNG';
  await delay(350);
  const baseline = fileWrites;
  if (extended) {
    const latency = await js(`(async () => {
      const el = document.querySelector('input[data-day-type="mon"][data-slot-index="8"][data-col-key="title"]');
      el.focus();
      const times = [];
      for (const ch of 'abcdefghijklmnopqrstuvwxyz1234') {
        const start = performance.now();
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el, el.value + ch);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(requestAnimationFrame);
        times.push(performance.now() - start);
      }
      return times.sort((a,b) => a-b);
    })()`);
    console.log('30 keystrokes, P95 input to rAF ms', latency[28], 'writes', fileWrites - baseline);
    assert.equal(fileWrites, baseline);
  }
  await enter(input, longName, 'Enter');
  await until('save on Enter', () => read().tasks.length > 0);
  assert.equal(fileWrites - baseline, 1);
  assert.deepEqual(read().tasks.map(t => t.title), [longName]);
  const first = read().tasks[0];
  assert.notEqual(first.categoryId, 'cat-schedule');
  await until('saved row', () => js('Boolean(document.querySelector(' + JSON.stringify(input + '[data-report-id]') + '))'));
  await enter(input, '', 'Escape');
  await js('document.activeElement.blur()');
  await delay(350);
  assert.deepEqual(read().tasks, [first]);
  console.log('Enter saved one personal task. Escape preserved the original.');
  const formulaFields = () => js('Array.from(document.querySelectorAll(".formula-bar-container input, .formula-bar-container select"), el => el.getAttribute("aria-label"))');
  const focusDay = day => js('document.querySelector(' + JSON.stringify(input.replace('"mon"', '"' + day + '"')) + ').focus()');
  const moveColumn = (source, target) => js(`(() => {
    const row = document.querySelector(${JSON.stringify(input)}).closest('tr');
    const dataTransfer = new DataTransfer();
    dataTransfer.setData('text/col-reorder', '${source}');
    row.querySelector('[data-col-key="${target}"]').closest('td').dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer }));
  })()`);
  await focusDay('mon');
  const standard = ['Tên việc đang chọn', 'Loại việc', 'Giờ bắt đầu', 'Giờ kết thúc'];
  assert.deepEqual(await formulaFields(), standard);
  if (process.env.DAILYPLAN_CAPTURE === '1') {
    await delay(100);
    const shot = await web.debugger.sendCommand('Page.captureScreenshot');
    fs.writeFileSync(path.join(root, 'formula.png'), Buffer.from(shot.data, 'base64'));
  }
  await moveColumn('timeEnd', 'title');
  await until('formula follows column reorder', async () => (await formulaFields())[0] === 'Giờ kết thúc');
  assert.deepEqual(await formulaFields(), [standard[3], ...standard.slice(0, 3)]);
  await moveColumn('timeEnd', 'time');
  await until('restore formula order', async () => (await formulaFields())[0] === 'Tên việc đang chọn');
  assert.deepEqual(await formulaFields(), standard);
  await focusDay('urgent');
  assert.deepEqual(await formulaFields(), standard.slice(0, 2));
  const shortcut = key => js("document.activeElement.blur();document.body.dispatchEvent(new KeyboardEvent('keydown', {bubbles:true,cancelable:true,ctrlKey:true,key:'" + key + "'}))");
  await js('document.querySelector(' + JSON.stringify(input) + ').focus()');
  await web.debugger.sendCommand('Input.imeSetComposition', { text: 'tiế', selectionStart: 3, selectionEnd: 3 });
  await js('document.activeElement.dispatchEvent(new KeyboardEvent("keydown",{bubbles:true,key:"Enter",isComposing:true}))');
  assert.deepEqual(read().tasks, [first]);
  await web.debugger.sendCommand('Input.insertText', { text:'tiếng Việt' });
  assert.ok(await js('document.activeElement.value.includes("tiếng Việt")'));
  await js('document.activeElement.dispatchEvent(new KeyboardEvent("keydown",{bubbles:true,key:"Escape"}))');
  await delay(150);
  assert.deepEqual(read().tasks, [first]);
  console.log('Chromium IME composition, commit and Escape preserved the saved task.');
  const paste = input.replace('index="8"', 'index="10"');
  await js("(() => {const data=new DataTransfer();data.setData('text/plain', 'Dòng 1\\nDòng 2');document.querySelector(" +
    JSON.stringify(paste) + ").dispatchEvent(new ClipboardEvent('paste',{ bubbles:true, cancelable:true, clipboardData:data }));})()");
  await until('paste two rows', () => read().tasks.length === 3);
  assert.deepEqual(read().tasks.map(t => t.rowIndex), [8,10,11]);
  await delay(100);
  await shortcut('z');
  await until('undo paste', () => read().tasks.length === 1);
  await shortcut('y');
  await until('redo paste', () => read().tasks.length === 3);
  await shortcut('z');
  await until('undo paste again', () => read().tasks.length === 1);
  const check = () => js("document.querySelector(" + JSON.stringify(input) + ").closest('tr').querySelector('[role=checkbox]').click()");
  await check();
  await until('toggle completion', () => read().tasks[0].isCompleted);
  await shortcut('z');
  await until('undo completion', () => !read().tasks[0].isCompleted);
  assert.deepEqual(read().tasks, [first]);
  console.log('Paste, undo, redo and completion checks passed.');
  assert.equal(await js('document.querySelector(".vscode-menubar").getBoundingClientRect().left'), 0);
  if (extended) {
    const bell = 'document.querySelector(' + JSON.stringify(input) + ').closest("tr").querySelector(".is-reminder-btn")';
    const openReminder = async () => {
      await js(bell + '.scrollIntoView({block:"center"})');
      await delay(100);
      await js(bell + '.click()');
      await until('reminder opened', () => js('Boolean(document.querySelector(".task-lead-popover"))'));
    };
    const anchored = () => js(`(() => {
      const a = ${bell}.getBoundingClientRect();
      const p = document.querySelector('.task-lead-popover')?.getBoundingClientRect();
      return !!p && a.width > 0 && p.left >= 0 && p.right <= innerWidth && p.top >= 0 && p.bottom <= innerHeight &&
        p.left < a.right && p.right > a.left && Math.min(Math.abs(a.top-p.bottom), Math.abs(p.top-a.bottom)) < 7;
    })()`);
    await focusDay('mon');
    await openReminder();
    await js('document.querySelector(".task-lead-preset-row button").click(); document.activeElement.blur()');
    await until('five minute reminder saved', () => read().tasks[0].customLeadMinutes === 5);
    await openReminder();
    await delay(150);
    assert.ok(await anchored(), 'saved reminder stays by its visible button');
    if (process.env.DAILYPLAN_CAPTURE === '1') {
      const shot = await web.debugger.sendCommand('Page.captureScreenshot');
      fs.writeFileSync(path.join(root, 'reminder.png'), Buffer.from(shot.data, 'base64'));
    }
    const [width, height] = win.getContentSize();
    win.setContentSize(width - 80, height);
    await delay(180);
    assert.ok(await anchored(), 'reminder follows window resize');
    win.setContentSize(width, height);
    await js(bell + '.scrollIntoView({block:"end"})');
    await delay(180);
    assert.ok(await anchored(), 'reminder follows scrolling');
    await js('document.querySelector(".task-lead-chip.is-mute").click()');
    await until('muted reminder saved', () => read().tasks[0].customLeadMinutes === 0);
    await openReminder();
    await until('muted reminder anchored', anchored);
    await js('window.dispatchEvent(new KeyboardEvent("keydown", {key:"Escape"}))');
    await until('dismiss reminder', () => js('!document.querySelector(".task-lead-popover")'));
    await shortcut('z');
    await until('undo mute', () => read().tasks[0].customLeadMinutes === 5);
    await shortcut('z');
    await until('undo reminder', () => read().tasks[0].customLeadMinutes === undefined);
    console.log('Menu edge, saved and muted reminder positions, Escape and undo passed.');
  }
  await web.debugger.sendCommand('Page.enable');
  await web.debugger.sendCommand('Page.addScriptToEvaluateOnNewDocument', { source:
    'window.activeTimers = new Map(); const start = window.setInterval; const stop = window.clearInterval;' +
    'window.setInterval = (f, ms, ...args) => { const id=start(f,ms,...args); window.activeTimers.set(id,ms); return id };' +
    'window.clearInterval = id => { window.activeTimers.delete(id); stop(id) };'
  });
  const reload = once(web, 'did-finish-load');
  web.reload();
  await reload;
  await until('task after restart', () => js('Boolean(document.querySelector(' + JSON.stringify(input + '[data-report-id]') + '))'));
  await shortcut('z');
  await until('undo after reload', () => read().tasks.length === 0);
  await shortcut('y');
  await until('redo after reload', () => read().tasks.length === 1);
  assert.deepEqual(read().tasks, [first]);
  console.log('History replayed after reload.');
  await until('settled toasts', () => js('!document.querySelector(".toast-card")'));
  await delay(500);
  const idle = () => js('JSON.stringify({timers: [...activeTimers.values()].sort(), mutations: window.idleWrites, tags: window.idleTags})');
  await js('window.idleWrites=0;window.idleTags={};window.monitor=new MutationObserver(m=>{window.idleWrites+=m.length;for(const e of m){const k=e.target.nodeName+"/"+e.attributeName;idleTags[k]=(idleTags[k]||0)+1}});monitor.observe(document.querySelector(".grid-cell-card"),{subtree:true,attributes:true,childList:true,characterData:true})');
  const initial = JSON.parse(await idle());
  const idleStart = fileWrites;
  await delay(extended ? 60000 : 1200);
  assert.equal(fileWrites, idleStart);
  const final = JSON.parse(await idle());
  await js('monitor.disconnect()');
  console.log(extended ? 'Idle 60s' : 'Idle 1.2s', JSON.stringify({ initial, final }));
  assert.deepEqual(initial.timers, final.timers);
  assert.ok(final.mutations < 12);
  if (extended) {
    const before = fileWrites;
    await js("(() => {const data=new DataTransfer();data.setData('text/plain',Array.from({length:100},(_,i)=>'Dòng '+i).join('\\n'));document.querySelector(" +
      JSON.stringify(paste) + ").dispatchEvent(new ClipboardEvent('paste',{ bubbles:true, cancelable:true, clipboardData:data }));})()");
    await until('100 tasks', () => read().tasks.length === 101);
    assert.equal(fileWrites - before, 1);
    await delay(200);
    await shortcut('z');
    await until('undo 100', () => read().tasks.length === 1);
    assert.equal(fileWrites - before, 2);
    console.log('100 rows saved in one replacement and undone in one replacement');
  }
  if (extended) {
    const probe = path.join(root, 'second.cjs');
    fs.writeFileSync(probe, [
      "const {app} = require('electron');",
      "app.setPath('appData', __dirname);",
      "app.setPath('userData', require('node:path').join(__dirname, 'DailyPlan_V2_App'));",
      "app.exit(app.requestSingleInstanceLock() ? 1 : 0);",
    ].join('\n'));
    const original = fs.readFileSync(db);
    const second = require('node:child_process').spawn(process.execPath, [probe], {windowsHide:true, stdio:'ignore'});
    const [code] = await once(second, 'exit');
    assert.equal(code, 0);
    assert.deepEqual(fs.readFileSync(db), original);
    console.log('A second Electron process could not claim the test profile.');
  }
  const show = Notification.prototype.show;
  Notification.prototype.show = () => {};
  await js('window.api.updateNotificationConfig({enabled:false,minimizeToTray:true})');
  win.close();
  await until('hide to tray', () => !win.isVisible());
  win.showInactive();
  await js('window.api.updateNotificationConfig({enabled:false,minimizeToTray:false})');
  Notification.prototype.show = show;
  console.log('Close to tray and restore passed. System toast suppressed.');
  async function palette(query, id) {
    await shortcut('k');
    await until('palette', () => js('document.activeElement?.getAttribute("role") === "combobox"'));
    await enter('.command-palette-card input', query, 'Enter');
    await until('search focus ' + id, () => js('document.activeElement?.dataset.reportId === ' + JSON.stringify(id)));
  }
  await palette(DEFAULT_CATEGORIES.at(-1).name, 'goal:' + DEFAULT_CATEGORIES.at(-1).id);
  await palette(schedules[0].subjects[0].teacher, JSON.stringify([schedules[0].id, schedules[0].subjects[0].id]));
  await palette('Thử nhập nhanh', first.id);
  for (const day of ['tue', 'wed', 'thu', 'fri', 'sat', 'sun', undefined]) {
    await js('document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }))');
    await until('Tab to ' + day, () => js('document.activeElement?.dataset.dayType === ' + JSON.stringify(day)));
  }
  await js('document.querySelector(".vscode-menu-btn").click()');
  await js('[...document.querySelectorAll(".vscode-menu-row")].find(e=>e.textContent.includes("hằng ngày")).click()');
  await until('backup controls under File', () => js('Boolean(document.querySelector("dialog[open] .backup-path-text")?.textContent)'));
  await js('document.querySelector("dialog[open]").close()');
  console.log('Palette focus, Tab out of grid and File backup settings passed.');
  for (const format of ['xlsx', 'ics', 'csv']) {
    const exported = path.join(root, 'week.' + format);
    dialog.showSaveDialog = async (_, options) => {
      assert.ok(options.defaultPath.includes('DailyPlan_Week_'));
      return { canceled: false, filePath: exported };
    };
    await js('document.querySelector(".vscode-menu-btn").click()');
    await js('[...document.querySelectorAll(".vscode-menu-row")].find(e=>e.textContent.includes("(.' +
      format + ')") && e.textContent.includes("Tuần đang xem")).click()');
    await until('week export ' + format, () => fs.existsSync(exported));
    const bytes = fs.readFileSync(exported);
    if (format === 'xlsx') assert.equal(bytes.subarray(0, 2).toString(), 'PK');
    else assert.ok(bytes.toString().includes(format === 'csv' ? longName : 'BEGIN:VCALENDAR'));
  }
  console.log('Exported Excel, CSV and iCalendar from the weekly File menu.');
  const widths = [[1050,700], [1366,768], [1920,1080], [1050,700,'dark'], [1366,768,'dark'], [840,560,'dark']];
  const tabs = ['.cell-input-title', '.gantt-timeline-view-container', '.schedule-dashboard-view-container',
    '.yearly-plan-view-container', '.bento-analytics-wrapper'];
  for (const [width, height, theme = 'light'] of widths) {
    if (await js('document.body.classList.contains("theme-dark")') !== (theme === 'dark')) {
      await js('document.querySelector(".btn-header-theme").click()');
      await until(theme, () => js('document.body.classList.contains("theme-' + theme + '")'));
    }
    win.setContentSize(width, height);
    await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile: false,
    });
    for (let i = 0; i < tabs.length; i++) {
      await js('document.querySelectorAll(".btn-page-tab")[' + i + '].click()');
      await until(tabs[i], () => js('Boolean(document.querySelector("' + tabs[i] + '"))'));
      if (!i) await js('document.querySelectorAll(".grid-sheet-wrapper").forEach(el => el.scrollTop = 0)');
      await delay(180);
      const stats = await js(`(() => {
        const list = s => [...document.querySelectorAll(s)];
        return {
          width: innerWidth, height: innerHeight, overflow: document.body.scrollWidth - innerWidth,
          names: list('.grid-subject-name').map(el => { const css = getComputedStyle(el); return [el.textContent, el.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)]; }),
          week: list('.header-center-nav').length,
          innerScroll: list('.area-table-wrapper').filter(el => el.scrollHeight > el.clientHeight).length,
          columns: list('.area-cards-grid-container').map(el => getComputedStyle(el).gridTemplateColumns),
          tables: list('.area-table-wrapper').map(el => el.clientHeight),
          menu: list('.btn-page-tab').length,
          formatting: Boolean(document.querySelector('.formula-input')),
        };
      })()`);
      console.log(theme, tabs[i], JSON.stringify(stats));
      if (theme === 'light' && width === 1050 && i === 1) {
        await js('document.querySelector(".tray-task-card summary").click()');
        await js('document.querySelector(".tray-task-card form").requestSubmit()');
        await until('schedule from tray', () => read().tasks[0].startTime === '08:00');
        assert.equal(read().tasks[0].endTime, '09:00');
        await js('document.querySelectorAll(".btn-page-tab")[4].click()');
        const clash = '[...document.querySelectorAll("button")].find(el=>el.textContent.startsWith("Trùng lịch"))';
        await until('Monday conflict in report', () => js('Boolean(' + clash + ')'));
        await js(clash + '.click()');
        await until('conflict target', () => js('document.activeElement.dataset.dayType === "mon" && Boolean(document.activeElement.dataset.reportId)'));
        await js('document.querySelector(".btn-cell-expand.active").click()');
        console.log('A real overlap jumped to the Monday task.');

        await shortcut('z');
        await until('undo time', () => read().tasks[0].startTime === '');
        assert.deepEqual(read().tasks, [first]);
      }
      if (theme === 'light' && width === 1050 && i === 3) {
        await js('document.querySelector(\'button[title="Đưa vào tuần…"]\').click()');
        await until('goal day dialog', () => js('Boolean(document.querySelector("dialog[open] select"))'));
        await js('document.querySelector("dialog[open] select").value="tue";document.querySelector("dialog[open] form").requestSubmit()');
        await until('goal into week', () => read().tasks.length === 2);
        const added = read().tasks[1];
        assert.equal(added.dayType, 'tue');
        assert.equal(added.rowIndex, 1);
        assert.equal(added.title, read().categories.find(c => c.id === added.categoryId).name);
        await shortcut('z');
        await until('undo goal task', () => read().tasks.length === 1);
        console.log('Scheduling from the tray and adding a goal to Tuesday passed.');
      }
      assert.equal(stats.menu, 5);
      assert.equal(stats.week, i < 2 ? 1 : 0);
      if (i === 0) {
        assert.equal(stats.names.length, 4);
        assert.equal(new Set(stats.names.map(item => item[0])).size, 4);
        const threshold = width >= 1366 ? 127 : width >= 1050 ? 110 : 1;
        assert.ok(stats.names.every(item => item[1] >= threshold));
        assert.equal(await js('document.body.innerText.includes("getISOWeeks")'), false);
        assert.ok(await js('document.querySelector(".formula-input").getBoundingClientRect().right <= innerWidth'));
      }
      if (i === 3) {
        assert.ok(stats.tables.length >= 7 && stats.tables.every(h => h > 45));
        assert.equal(stats.innerScroll, 0);
      }
      if (i > 0) assert.equal(stats.formatting, false);
      if (process.env.DAILYPLAN_CAPTURE === '1') {
        const image = await web.debugger.sendCommand('Page.captureScreenshot');
        fs.writeFileSync(path.join(root, theme + '-' + width + '-' + i + '.png'), Buffer.from(image.data, 'base64'));
      }
    }
  }
  assert.equal(await js('document.querySelector("#print-document-container") === null'), true);
  console.log('PDF artifacts in ' + root);
  for (const size of ['A4', 'A3']) for (const orientation of ['Ngang', 'Dọc']) {
    const pdf = path.join(root, size + '-' + orientation + '.pdf');
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: pdf });
    await shortcut('p');
    await until('PDF preview', () => js('Boolean(document.querySelector(".print-preview-document"))'));
    const chip = label => js('[...document.querySelectorAll(".pdf-chip-btn")].find(b=>b.textContent.includes(' + JSON.stringify(label) + ')).click()');
    await chip('Khổ ' + size);
    await chip(orientation);
    assert.equal(await js('document.querySelectorAll(".pdf-screen-toggle-card.selected").length'), 2);
    await js('document.querySelectorAll(".pdf-screen-toggle-card")[3].click()');
    await js('document.querySelector(".pdf-btn-submit").click()');
    await until('PDF written', () => fs.existsSync(pdf));
    assert.equal(fs.readFileSync(pdf).subarray(0, 5).toString(), '%PDF-');
    await until('print cleanup', () => js('!document.querySelector("#print-document-container,#dailyplan-dynamic-print-style,.pdf-btn-submit")'));
  }
  console.log('Printed A4/A3 portrait and landscape through Chromium.');
  await js('document.querySelectorAll(".btn-page-tab")[4].click()');
  const floating = '[...document.querySelectorAll("button")].find(el=>el.textContent.includes("Gắn giờ"))';
  await until('report action', () => js('Boolean(' + floating + ')'));
  await js(floating + '.click()');
  await until('report to unscheduled task', () => js('document.activeElement?.dataset.reportId === ' + JSON.stringify(first.id)));
  console.log('Report to focused unscheduled task passed.');
  if (extended) {
    const count = () => web.debugger.sendCommand('Memory.getDOMCounters');
    await web.debugger.sendCommand('HeapProfiler.collectGarbage');
    const before = await count();
    for (let i = 0; i < 20; i++) {
      await shortcut('p');
      await until('open preview', () => js('Boolean(document.querySelector(".pdf-btn-cancel"))'));
      await js('document.querySelector(".pdf-btn-cancel").click()');
      await until('close preview', () => js('!document.querySelector(".print-preview-document")'));
      await js('document.body.dispatchEvent(new KeyboardEvent("keydown",{key:"F2",bubbles:true}))');
      await until('open appearance', () => js('Boolean(document.querySelector(".appearance-drawer.open"))'));
      await js('document.querySelector(".appearance-drawer .drawer-close-btn[title^=Đóng]").click()');
      await until('close appearance', () => js('!document.querySelector(".appearance-drawer")'));
    }
    await delay(500);
    await web.debugger.sendCommand('HeapProfiler.collectGarbage');
    console.log('20 preview + drawer cycles', JSON.stringify({before,after:await count()}));
  }
  await testSemester();
  async function testSemester() {
    const click = selector => js('document.querySelector(' + JSON.stringify(selector) + ').click()');
    const open = selector => until(selector, () => js('Boolean(document.querySelector(' + JSON.stringify(selector) + '))'));
    const change = (selector, value) => js('(()=>{const el=document.querySelector(' + JSON.stringify(selector) +
      ');el.value=' + JSON.stringify(value) + ';el.dispatchEvent(new Event("change",{bubbles:true}))})()');
    const snapshot = async file => {
      await delay(250);
      if (process.env.DAILYPLAN_CAPTURE !== '1') return;
      const shot = await web.debugger.sendCommand('Page.captureScreenshot');
      fs.writeFileSync(path.join(root, file + '.png'), Buffer.from(shot.data, 'base64'));
    };
    await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
      width: 1050, height: 700, deviceScaleFactor: 1, mobile: false,
    });
    await click('.btn-page-tab:nth-child(3)');
    await open('.btn-create-schedule');
    await click('.btn-schedule-delete');
    await open('[role=alertdialog]');
    assert.equal(await js('document.activeElement.innerText.trim()'), 'Hủy');
    await web.debugger.sendCommand('Input.dispatchKeyEvent', { type: 'keyDown', key:'Enter', code:'Enter', windowsVirtualKeyCode:13, text:'\r' });
    await web.debugger.sendCommand('Input.dispatchKeyEvent', { type: 'keyUp', key:'Enter', code:'Enter', windowsVirtualKeyCode:13 });
    await until('Enter on cancel', () => js('!document.querySelector("[role=alertdialog]")'));
    assert.equal(read().schedules.length, schedules.length);
    console.log('Enter on Cancel preserved the timetable.');
    await click('.btn-schedule-edit-full');
    for (const [index, type] of ['blearning', 'theory', 'theory'].entries()) {
      await open('.btn-subject-edit');
      await click('.btn-subject-edit');
      await open('.subject-dialog[open]');
      const name = index === 2 ? schedules[0].subjects[0].name : 'Lần sửa ' + index;
      await enter('.inline-input-name', name, 'End');
      await click('.subject-dialog .pill-' + type);
      if (!index) {
        const online = '[aria-label="Các tuần trực tuyến"]';
        await enter(online, '2abc, 3.5', 'End');
        assert.ok(await js('document.querySelector(".btn-inline-save").disabled'));
        await enter(online, '2, 4', 'End');
      }
      await click('.btn-inline-save');
      await until('subject draft', () => js('document.body.innerText.includes("TKB chưa lưu")'));
      assert.ok(!await js('document.querySelector(".btn-modal-save").disabled'));
      if (index === 1) await shortcut('s');
      else await click('.btn-modal-save');
      await until('repeated save ' + index, () => read().schedules[0].subjects[0].name === name);
      await until('clean after edit', () => js('!document.body.innerText.includes("TKB chưa lưu")'));
      const saved = read().schedules[0].subjects[0];
      for (const [key, value] of Object.entries(subjectFields)) assert.equal(saved[key], value);
      assert.equal(saved.classType, type);
      assert.deepEqual(saved.onlineWeeks, index ? undefined : [2, 4]);
    }
    await click('.btn-minimize-schedule');
    await open('.btn-create-schedule');
    console.log('Three subject saves, preserved metadata, invalid weeks and B-Learning conversion passed.');
    await click('.btn-create-schedule');
    await open('.schedule-create-form');
    await enter('.schedule-create-form .week-start-field input', '2026-10-07', 'End');
    assert.equal(await js('document.querySelector(".schedule-create-form .schedule-range").textContent'),
      'Tuần 1 · 05/10/2026 – Tuần 25 · 28/03/2027');
    await click('.semester-display-choice input');
    await click('.schedule-create-dialog .btn-create-submit');
    await open('.schedule-inline-expanded-card');
    await until('unselected semester', () => read().appearanceSettings.weekScheduleId === '');
    assert.ok(!await js('document.querySelector(".dashboard-week-dual-display").innerText.includes("Học kỳ")'));
    await click('.btn-add-subject-slot');
    await open('.subject-dialog[open]');
    await enter('.inline-input-name', 'Cơ sở dữ liệu', 'End');
    await js('document.activeElement.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",isComposing:true,bubbles:true}))');
    const subjectEnd = '.subject-dialog [title="Tuần kết thúc học môn này"]';
    await enter(subjectEnd, '26', 'End');
    assert.ok(await js('document.querySelector(".btn-inline-save").disabled'));
    await enter(subjectEnd, '25', 'End');
    await click('button[title="Tuần chẵn học TH"]');
    assert.match(await js('document.querySelector(\'[aria-label="Các tuần thực hành"]\').value'), /22, 24$/);
    await snapshot('subject');
    assert.ok(await js('document.querySelector(".subject-dialog").open'));
    await click('.btn-inline-save');
    await enter('.input-schedule-name', 'Học kỳ mùa thu', 'End');
    await enter('.schedule-inline-expanded-card .week-start-field input', '2026-10-14', 'End');
    assert.equal(await js('document.querySelector(".input-group-range .schedule-range").textContent'),
      'Tuần 1 · 12/10/2026 – Tuần 25 · 04/04/2027');
    await js('window.originalConfirm = window.confirm; window.confirm = () => false; true');
    await click('.btn-minimize-schedule');
    await js('window.confirm = window.originalConfirm; true');
    assert.ok(await js('Boolean(document.querySelector(".schedule-inline-expanded-card"))'));
    const realMessage = dialog.showMessageBoxSync;
    let caughtDraft = false;
    dialog.showMessageBoxSync = () => { caughtDraft = true; return 0; };
    await js('window.api.closeWindow()');
    await until('stay open with timetable draft', () => caughtDraft);
    dialog.showMessageBoxSync = realMessage;
    assert.ok(!win.isDestroyed());
    await click('.btn-page-tab:first-child');
    await open('.week-number-pill');
    assert.ok(await js('document.body.innerText.includes("TKB chưa lưu")'));
    await click('.btn-page-tab:nth-child(3)');
    await open('.schedule-inline-expanded-card');
    assert.equal(await js('document.querySelector(".input-schedule-name").value'), 'Học kỳ mùa thu');
    assert.equal(await js('document.querySelector(".schedule-inline-expanded-card .week-start-field input").value'), '2026-10-14');
    assert.equal(read().schedules.find(s => s.startDate === '2026-10-07').subjects.length, 0);
    await shortcut('s');
    await until('Ctrl+S saves draft', () => read().schedules.some(s => s.startDate === '2026-10-14' &&
      s.name === 'Học kỳ mùa thu' && s.subjects[0]?.name === 'Cơ sở dữ liệu'));
    await until('clean draft', () => js('!document.body.innerText.includes("TKB chưa lưu")'));
    console.log('Timetable draft survived cancel and tab change. Ctrl+S persisted subject, name and date.');
    await click('.dashboard-week-dual-display');
    await open('.week-anchor-dialog[open]');
    const autumn = read().schedules.find(s => s.name === 'Học kỳ mùa thu');
    assert.equal(await js('document.querySelector(".week-anchor-dialog select").value'), autumn.id);
    const destination = '.week-destination input';
    await enter(destination, '26', 'End');
    assert.ok(await js('document.querySelector(".week-anchor-dialog [name=jump]").disabled'));
    await enter(destination, '3', 'End');
    assert.equal(await js('document.querySelector(".week-destination strong").textContent'), '26/10/2026 – 01/11/2026');
    await snapshot('timetable-picker');
    await click('.week-anchor-dialog [name=jump]');
    await until('jump to teaching week 3', () => js('document.querySelector(".dashboard-week-dual-display").innerText.includes("Tuần 3 (")'));
    await enter('.weeks-range-inputs input', '4', 'End');
    assert.match(await js('document.querySelector(".btn-sync-week-anchor").textContent'), /tuần 4/);
    await click('.btn-sync-week-anchor');
    await until('show first active week', () => js('document.querySelector(".dashboard-week-dual-display").innerText.includes("Tuần 4 (")'));
    assert.equal(read().schedules.find(s => s.id === autumn.id).startWeek, 4);
    await click('.btn-minimize-schedule');
    await click('.btn-create-schedule');
    await open('.schedule-create-form');
    await enter('.schedule-create-form .week-start-field input', '2027-01-03', 'End');
    await click('.btn-semester-chip:nth-child(2)');
    assert.equal(await js('document.querySelector(".semester-presets-row input[aria-label]").value'), '2026-2027');
    assert.match(await js('document.querySelector("#schedule-name").value'), /Học kỳ 2 2026-2027/);
    await enter('[aria-label="Năm học"]', '2026–2027', 'End');
    await snapshot('create');
    assert.ok(await js('document.querySelector(".schedule-create-dialog .btn-create-submit").getBoundingClientRect().bottom < innerHeight'));
    await click('.schedule-create-dialog .btn-create-submit');
    await open('.schedule-inline-expanded-card');
    assert.equal(await js('document.querySelector(".semester-presets-row input[aria-label]").value'), '2026–2027');
    await snapshot('edit');
    const id = read().schedules.find(s => s.startDate === '2027-01-03').id;
    await until('selected semester', () => read().appearanceSettings.weekScheduleId === id);
    await click('.btn-page-tab:first-child');
    await open('.week-number-pill');
    const pill = () => js('document.querySelector(".week-number-pill").innerText');
    assert.match(await pill(), /Tuần 1 .*Học kỳ 2.*\nTuần 53\/53 · 2026/);
    const calendarToggle = 'button[aria-label="Lịch tháng và thao tác tuần"]';
    if (!await js('Boolean(document.querySelector(".mini-calendar-header"))')) await click(calendarToggle);
    await open('.mini-cal-cell.is-selected-day');
    const selectedDate = () => js('document.querySelector(".mini-cal-cell.is-selected-day")?.getAttribute("aria-label")');
    assert.equal(await selectedDate(), '2027-01-03');
    assert.match(await js('document.querySelector(".mini-calendar-header").textContent'), /Tháng 1 .*2027/);
    await click('.mini-calendar-header');
    await open('.month-picker-popover');
    assert.equal(await js('document.querySelector(".btn-month-item.is-selected-month").textContent'), 'Tháng 1');
    await click('.btn-picker-close');
    await snapshot('semester-1');
    const cutFrom = input.replace('index="8"', 'index="11"');
    const pasteTo = input.replace('index="8"', 'index="12"');
    const gridKey = async (selector, key) => {
      await js('document.querySelector(' + JSON.stringify(selector) + ').focus()');
      await delay(60);
      return js('(()=>{const el=document.activeElement;el.setSelectionRange(0,0);return !el.dispatchEvent(new KeyboardEvent("keydown",{bubbles:true,cancelable:true,ctrlKey:' +
        (key !== 'Escape') + ',key:' + JSON.stringify(key) + '}))})()');
    };
    await enter(cutFrom, 'Dời qua năm', 'Enter');
    await until('created in week 53', () => read().tasks.some(t => t.title === 'Dời qua năm' && t.dateStr === '2026-12-28'));
    const oldTask = read().tasks.find(t => t.title === 'Dời qua năm');
    const writesBeforeCut = fileWrites;
    assert.ok(await gridKey(cutFrom, 'x'));
    assert.ok(await gridKey(cutFrom, 'Escape'));
    assert.equal(await gridKey(pasteTo, 'v'), false);
    assert.ok(await gridKey(cutFrom, 'x'));
    assert.ok(await gridKey(cutFrom, 'v'));
    assert.equal(fileWrites, writesBeforeCut);
    await js('document.activeElement.blur()');
    await web.debugger.sendCommand('Emulation.clearDeviceMetricsOverride');
    win.setContentSize(1050, 700);
    web.setZoomFactor(1.25);
    await snapshot('zoom-125');
    console.log('125% renderer', await js('JSON.stringify([innerWidth,innerHeight,document.querySelector(".btn-header-theme").getBoundingClientRect().right])'));
    assert.ok(await js('document.querySelector(".btn-header-theme").getBoundingClientRect().right <= innerWidth'));
    web.setZoomFactor(1);
    await click('button[aria-label="Tuần sau"]');
    assert.match(await pill(), /Tuần 2 .*Học kỳ 2.*\nTuần 1\/52 · 2027/);
    assert.equal(await selectedDate(), '2027-01-10');
    assert.ok(await gridKey(pasteTo, 'v'));
    const byId = () => read().tasks.filter(t => t.id === oldTask.id);
    await until('move to week 1', () => byId()[0]?.dateStr === '2027-01-04');
    assert.equal(byId().length, 1);
    assert.equal(byId()[0].rowIndex, 12);
    assert.equal(fileWrites, writesBeforeCut + 1);
    await shortcut('z');
    await until('undo move to week 1', () => byId()[0]?.dateStr === oldTask.dateStr);
    assert.deepEqual(byId(), [oldTask]);
    await shortcut('z');
    await until('undo temporary task', () => byId().length === 0);
    console.log('Ctrl+X, Escape, same-cell paste, ISO 53 to 1 and undo passed.');
    await click('.btn-page-tab:nth-child(2)');
    await open('.gantt-day-column.is-focused-col');
    await until('Sunday selected in hourly view', () => js('document.querySelector(".gantt-day-column.is-focused-col .day-date").textContent.includes("10/01")'));
    await js('document.querySelector(".gantt-grid-scroll-wrapper").dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowLeft",bubbles:true,cancelable:true}))');
    await delay(100);
    assert.ok(await js('document.querySelector(".gantt-day-column.is-focused-col .day-date").textContent.includes("09/01")'));
    const keyAt = (selector, key, ctrlKey = false) => js('document.querySelector(' + JSON.stringify(selector) +
      ').dispatchEvent(new KeyboardEvent("keydown",{key:' + JSON.stringify(key) + ',bubbles:true,cancelable:true,ctrlKey:' + ctrlKey + '}))');
    const grid = '.gantt-grid-scroll-wrapper';
    await keyAt(grid, 'z');
    await keyAt(grid, 'w');
    await until('compact hours', () => js('document.querySelector(".gantt-canvas-body").clientHeight === 680'));
    await click('.gantt-day-column.is-focused-col .gantt-canvas-grid-line:nth-child(9)');
    await open('.gantt-inline-input');
    await enter('.gantt-inline-input', 'Kiểm tra kéo giờ', 'End');
    await js('document.activeElement.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",isComposing:true,bubbles:true}))');
    assert.ok(await js('Boolean(document.querySelector(".gantt-inline-input"))'));
    await keyAt('.gantt-inline-input', 's', true);
    const resized = () => read().tasks.find(t => t.title === 'Kiểm tra kéo giờ');
    await until('save hourly input', () => resized()?.startTime === '08:00');
    assert.equal(resized().dateStr, '2027-01-09');
    const block = '.gantt-day-column.is-focused-col .gantt-event-box[data-task-id]';
    await open(block);
    assert.equal(await js('document.querySelector(' + JSON.stringify(block) + ').style.top'), '80px');
    await js('document.querySelector(".gantt-day-column.is-focused-col .gantt-duration-resize-handle").dispatchEvent(new MouseEvent("mousedown",{bubbles:true,clientY:100}))');
    await js('window.dispatchEvent(new MouseEvent("mousemove",{clientY:120}))');
    await open('.is-resizing-box');
    assert.equal(await js('document.querySelector(".is-resizing-box").style.height'), '58px');
    await js('window.dispatchEvent(new MouseEvent("mouseup",{clientY:120}))');
    await until('two 10px steps equal 30 minutes', () => resized()?.endTime === '09:30');
    await keyAt(grid, 'z', true);
    await until('undo resize', () => resized()?.endTime === '09:00');
    await keyAt(grid, 'z', true);
    await until('undo hourly creation', () => !resized());
    console.log('Hourly editor saved on Ctrl+S. Resize at 10px/slot, 06–23 hours and two Ctrl+Z passed.');
    await click('.btn-page-tab:first-child');
    await open('.week-number-pill');
    if (!await js('Boolean(document.querySelector(".mini-calendar-header"))')) await click(calendarToggle);
    assert.equal(await selectedDate(), '2027-01-09');
    console.log('Calendar and Gantt arrows use the same day.');
    await click('.week-badge-info');
    await open('.week-anchor-dialog[open]');
    await change('.week-anchor-dialog select', '');
    await enter('.week-anchor-dialog .week-start-field input', '2027-04-05', 'End');
    await snapshot('shared-picker');
    await click('.week-anchor-dialog button[type=submit]');
    await until('shared anchor saved', () => read().appearanceSettings.customWeek1StartDate === '2027-04-05');
    await click('.week-badge-info');
    await open('.week-anchor-dialog[open]');
    await change('.week-anchor-dialog select', schedules[0].id);
    assert.equal(await js('document.querySelector(".week-anchor-dialog .week-start-field input").value'), '');
    assert.equal(await js('document.querySelector(".week-destination strong").textContent'), '05/04/2027 – 11/04/2027');
    await click('.week-anchor-dialog button[type=submit]');
    await until('inherited anchor', () => read().appearanceSettings.weekScheduleId === schedules[0].id);
    assert.ok(!read().schedules.find(s => s.id === schedules[0].id).startDate);
    await click('.week-badge-info');
    await open('.week-anchor-dialog[open]');
    await enter('.week-anchor-dialog .week-start-field input', '2027-01-06', 'End');
    await snapshot('picker');
    await click('.week-anchor-dialog [name=jump]');
    await until('separate anchor', () => read().schedules.find(s => s.id === schedules[0].id)?.startDate === '2027-01-06');
    await until('semester 1 active', () => read().appearanceSettings.weekScheduleId === schedules[0].id);
    assert.equal(read().schedules.find(s => s.id === id).startDate, '2027-01-03');
    assert.match(await pill(), /Tuần 1 .*Học kỳ 1.*\nTuần 1\/52 · 2027/);
    await click('button[aria-label="Tuần trước"]');
    assert.match(await pill(), /Trước Học kỳ 1/);
    await click('.week-badge-info');
    await open('.week-anchor-dialog[open]');
    assert.equal(await js('document.querySelector(".week-anchor-dialog .week-start-field input").value'), '2027-01-06');
    await change('.week-anchor-dialog label:has(option[value=iso]) select', 'iso');
    await click('.week-anchor-dialog button[type=submit]');
    await until('ISO only', async () => (await pill()) === 'Tuần 53/53 · 2026');
    await click('.btn-current-week');
    await until('ISO settings persisted', () => read().appearanceSettings.weekDisplayMode === 'iso');
    assert.equal(read().schedules.find(s => s.id === id).startDate, '2027-01-03');
    console.log('Semester picker, separate anchors, ISO year boundary, week 1 and 2 passed.');
  }
  const status = await js('window.api.backupStatus()');
  assert.ok(status.lastSuccess && !status.error, JSON.stringify(status));
  assert.ok(status.directory.startsWith(profile));
  powerMonitor.emit('resume');
  const afterRetry = await js('window.api.retryBackup()');
  assert.equal(afterRetry.lastSuccess, status.lastSuccess);
  assert.equal(fs.readdirSync(status.directory).length, 1);
  assert.equal(await js('Boolean(window.api.saveCustomFile || window.api.saveBinaryFile)'), false);
  const overlayReady = once(app, 'browser-window-created');
  await js('window.api.triggerNotificationTest({target:"overlay",title:"Thử lớp phủ"})');
  const [, overlay] = await overlayReady;
  assert.equal(overlay.webContents.getLastWebPreferences().sandbox, true);
  await until('overlay payload', () => overlay.webContents.executeJavaScript('Boolean(window.overlayApi && document.body.innerText.includes("Thử lớp phủ"))'));
  const overlayJs = code => overlay.webContents.executeJavaScript(code);
  const height = overlay.getBounds().height;
  for (let i = 0; i < (extended ? 20 : 1); i++) {
    await overlayJs('document.querySelector(".ov-split-caret").click()');
    await until('snooze opens', () => overlay.getBounds().height > height);
    assert.equal(await overlayJs('document.querySelectorAll(".ov-snooze-menu button").length'), 4);
    await overlayJs('document.querySelector(".ov-split-caret").click()');
    await until('snooze closes', () => overlay.getBounds().height === height);
    assert.equal(await overlayJs('document.querySelectorAll(".ov-snooze-menu").length'), 0);
  }
  console.log('Snooze menu expansion cycles', extended ? 20 : 1);
  console.log('Both preloads sandboxed. Overlay rendered. Daily snapshot verified.');
  // Exercise the native handlers with deterministic dialog answers in the test profile only.
  const exported = path.join(root, 'test-export.json');
  dialog.showSaveDialog = async () => ({ canceled: true });
  assert.ok((await js('window.api.exportFile({format:"json"})')).canceled);
  dialog.showSaveDialog = async () => ({ canceled: false, filePath: exported });
  assert.ok((await js('window.api.exportFile({format:"json"})')).success);
  assert.deepEqual(JSON.parse(fs.readFileSync(exported, 'utf8')).tasks, [first]);
  dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [exported] });
  dialog.showMessageBoxSync = () => 0;
  assert.equal(await js('window.api.importFullBackup()'), false);
  assert.deepEqual(read().tasks, [first]);
  dialog.showMessageBoxSync = () => 1;
  assert.ok(await js('window.api.importFullBackup()'));
  assert.ok(fs.readdirSync(path.join(profile, 'recovery')).some(name => name.startsWith('before-import-')));
  assert.deepEqual(read().tasks, [first]);
  console.log('JSON export, cancellation, import and recovery copy passed with simulated dialogs.');
  assert.deepEqual(errors, []);
  await js('document.querySelectorAll(".btn-page-tab")[0].click()');
  await until('grid on close', () => js('Boolean(document.querySelector(' + JSON.stringify(input) + '))'));
  const edited = 'Đã lưu khi thoát';
  await enter(input, edited, 'End');
  const rename = fs.renameSync;
  let refused = false;
  fs.renameSync = (source, dest) => {
    if (dest === db) throw new Error('Simulated save failure on close');
    return rename(source, dest);
  };
  dialog.showMessageBoxSync = () => { refused = true; return 0; };
  await js('window.api.closeWindow()');
  await until('stay open after save error', () => refused);
  assert.ok(!win.isDestroyed());
  assert.deepEqual(read().tasks, [first]);
  fs.renameSync = rename;
  app.once('will-quit', e => {
    e.preventDefault();
    try {
      assert.equal(read().tasks[0].title, edited);
      console.log('Failed close kept original. Retry flushed the draft before quit.');
      console.log('Desktop checks passed. Test artifacts at', root);
      app.exit(0);
    } catch (error) { console.error(error); app.exit(1); }
  });
  await js('window.api.closeWindow()');
}

run().catch(error => {
  console.error(error, errors);
  app.exit(1);
});
