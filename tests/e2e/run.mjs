// Browser test of the block in a real Moodle site. MODE=mock uses a stand-in for the solver, MODE=real uses the hosted solver.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';

const {BASE, ZIP, CONFIG, OUT, MODE = 'mock', MOODLE} = process.env;
const SOLVER = 'https://www.mathcelebrity.com';
const NAME = 'MathCelebrity Math Assistant';
const here = new URL('.', import.meta.url).pathname;
fs.mkdirSync(OUT, {recursive: true});
const results = [];
const requests = [];
let failed = 0;
let last;
const ok = (name, pass, note = '') => {
    results.push({name, pass: !!pass, note: String(note).slice(0, 400)});
    failed += pass ? 0 : 1;
    console.log(pass ? 'PASS' : 'FAIL', name, note);
};
const php = (...args) => execFileSync('php', args, {encoding: 'utf8'}).trim();
const browser = await chromium.launch();

const session = async(user, options = {}, noSolver = false) => {
    const context = await browser.newContext({viewport: {width: 1366, height: 900}, ...options});
    if (noSolver) {
        await context.route(SOLVER + '/**', (r) => r.abort());
    } else if (MODE === 'mock') {
        await context.route(SOLVER + '/**', (r) => r.fulfill({path: here + 'mock.html', contentType: 'text/html'}));
    }
    const page = await context.newPage();
    last = page;
    page.setDefaultTimeout(30000);
    page.on('request', (r) => {
        if (r.url().startsWith(SOLVER)) {
            r.allHeaders().then((h) => requests.push({user, method: r.method(), url: r.url(), referer: h.referer || '', cookie: h.cookie ? 'yes' : '', body: r.postData() || ''})).catch(() => {});
        }
    });
    page.on('pageerror', (e) => results.push({name: 'page error', pass: true, note: String(e).slice(0, 200)}));
    for (let attempt = 1; ; attempt++) {
        await page.goto(BASE + '/login/index.php');
        await page.waitForLoadState('networkidle');
        await page.fill('#username', user);
        await page.fill('#password', user === 'admin' ? 'Admin-pass-1!' : 'Test-pass-1!');
        await Promise.all([page.waitForNavigation({waitUntil: 'load', timeout: 90000}), page.click('#loginbtn')]);
        if (!await page.locator('#loginbtn').count()) {
            break;
        }
        const note = (await page.locator('.alert, .loginerrors').allInnerTexts()).join(' ').replace(/\s+/g, ' ');
        console.log('login', user, 'attempt', attempt, page.url(), note);
        if (attempt === 3) {
            throw new Error('Cannot sign in as ' + user + ': ' + note);
        }
    }
    return page;
};
const shot = (page, name, full = false) => page.screenshot({path: `${OUT}/${name}.png`, fullPage: full});
const openDrawer = async(page) => {
    const block = page.locator('.block_mathcelebrity').first();
    const open = page.locator('[data-toggler="drawers"][data-action="toggle"][data-target="theme_boost-drawers-blocks"]').first();
    if (!await block.isVisible() && await open.isVisible()) {
        await open.click();
        await page.waitForTimeout(700);
    }
};
const heightOf = (page, n = 0) => page.locator('iframe.block-mathcelebrity-frame').nth(n).evaluate((f) => f.style.height);

let step = 'install';
let page;
try {
    // Install the release file the way an administrator does it.
    page = await session('admin');
    await page.goto(BASE + '/admin/tool/installaddon/index.php');
    await page.getByRole('button', {name: 'Choose a file...'}).click();
    await page.getByRole('link', {name: 'Upload a file'}).click();
    await page.setInputFiles('input[name="repo_upload_file"]', ZIP);
    await page.getByRole('button', {name: 'Upload this file'}).click();
    await page.locator('.filepicker-filename a').waitFor();
    await page.getByRole('button', {name: 'Install plugin from the ZIP file'}).click();
    await page.waitForLoadState('load');
    const check = await page.locator('body').innerText();
    ok('Moodle accepts the ZIP file', /Validation (successful|passed)|Validating block_mathcelebrity/i.test(check) && !/\bError\b/.test(check), check.match(/Validat[^\n]*/)?.[0]);
    await shot(page, 'install-check', true);
    await page.getByRole('button', {name: 'Continue'}).click();
    for (let i = 0; i < 8; i++) {
        await page.waitForLoadState('load');
        const next = page.getByRole('button', {name: /^(Continue|Upgrade Moodle database now)$/});
        if (!/admin\/(index|upgrade)/.test(page.url()) || !await next.count()) {
            break;
        }
        await next.first().click();
    }
    const version = php('-r', 'define("CLI_SCRIPT",1);require($argv[1]);echo get_config("block_mathcelebrity","version");', CONFIG);
    ok('The plugin is installed', /^20\d{8}$/.test(version), 'version ' + version);
    const course = php(here + 'setup.php', CONFIG).match(/\d+$/)[0];
    const courseUrl = `${BASE}/course/view.php?id=${course}`;

    step = 'teacher';
    page = await session('teacher');
    await page.goto(courseUrl);
    await page.locator('input[name="setmode"]').click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(1500);
    if (!await page.getByRole('link', {name: 'Add a block'}).first().isVisible()) {
        await page.locator('[data-toggler="drawers"][data-action="toggle"][data-target="theme_boost-drawers-blocks"]').first().click();
    }
    await page.locator('[data-key="addblock"], a[data-blockregion]').first().click();
    await page.getByRole('link', {name: NAME}).or(page.locator('.modal').getByText(NAME)).first().click();
    await page.waitForLoadState('load');
    await page.locator('.block_mathcelebrity').first().waitFor({state: 'attached'});
    ok('A teacher adds the block', true);

    step = 'student';
    page = await session('student');
    await page.goto(courseUrl);
    await openDrawer(page);
    const block = page.locator('.block_mathcelebrity').first();
    await block.waitFor();
    ok('An enrolled student sees the block', await block.isVisible());
    ok('The notice and links are there', /sent to MathCelebrity for solving/.test(await block.innerText()) && await block.locator('a[href="' + SOLVER + '/privacy.php"]').count() === 1 && await block.locator('a[href="' + SOLVER + '/solver-widget.php"]').count() === 1);
    const solver = page.frameLocator('iframe.block-mathcelebrity-frame').first();
    await solver.locator('#sbox').waitFor();
    await page.waitForTimeout(1500);
    ok('The frame takes the reported height', /px$/.test(await heightOf(page)), await heightOf(page));

    if (MODE === 'mock') {
        await solver.locator('#grow').click();
        await page.waitForFunction(() => document.querySelector('iframe.block-mathcelebrity-frame').style.height === '1235px');
        ok('The frame grows with the content', true);
        const frame = page.frames().find((f) => f.url().startsWith(SOLVER));
        await frame.evaluate(() => window.bad());
        await page.evaluate(() => window.postMessage({type: 'mathcelebrity-widget-height', height: 700}, '*'));
        await page.waitForTimeout(500);
        ok('Wrong heights and other senders are ignored', await heightOf(page) === '1235px', await heightOf(page));

        php(here + 'setup.php', CONFIG, 'second-block');
        await page.goto(courseUrl);
        await openDrawer(page);
        await page.locator('iframe.block-mathcelebrity-frame').nth(1).scrollIntoViewIfNeeded();
        await page.frameLocator('iframe.block-mathcelebrity-frame').nth(1).locator('#grow').click();
        await page.waitForTimeout(800);
        const ids = await page.locator('.block-mathcelebrity-widget').evaluateAll((a) => a.map((e) => e.id));
        ok('Two blocks do not affect each other', ids.length === 2 && ids[0] !== ids[1] && await heightOf(page, 1) === '1235px' && await heightOf(page, 0) !== '1235px', ids.join(' ') + ' ' + await heightOf(page, 0));

        const off = await session('student', {}, true);
        await off.goto(courseUrl);
        await openDrawer(off);
        ok('Without the solver the link stays usable', await off.locator('.block_mathcelebrity a[href="' + SOLVER + '/solver-widget.php"]').first().isVisible());
        await off.goto(BASE + '/my/');
        ok('Moodle works without the solver', (await off.locator('body').innerText()).length > 50);
    } else {
        await shot(page, 'block-start');
        for (const [problem, want] of [['3x+7=22', /x\s*=\s*5/], ['1/2+1/3', /5\s*\/?\s*6/], ['midpoint of (2,4) and (6,10)', /\(?4\s*,\s*7\)?/], ['area of a circle with radius 5', /25π/], ['sin(30)', /0\.5|1\s*\/?\s*2/], ['derivative of x^3', /3x\s*2/]]) {
            await solver.locator('#sbox').fill(problem);
            await solver.locator('#home-search-button').click();
            await solver.locator('#mcwResult').waitFor({timeout: 60000}).catch(() => {});
            const text = (await solver.locator('#mcw').innerText()).replace(/\s+/g, ' ');
            const answer = text.slice(Math.max(0, text.indexOf('Problem')));
            ok('Solves ' + problem, want.test(answer) && /Steps/.test(answer), answer.slice(0, 220));
            if (problem === '3x+7=22') {
                await page.waitForTimeout(800);
                const fit = await page.frames().find((f) => f.url().startsWith(SOLVER)).evaluate(() => [document.getElementById('mcw').getBoundingClientRect().height, document.getElementById('mcw').scrollWidth, innerWidth]);
                ok('The whole solution fits in the frame', parseFloat(await heightOf(page)) >= fit[0] && fit[1] <= fit[2] + 1, (await heightOf(page)) + ' for ' + fit);
                await shot(page, 'block-solved');
                await block.screenshot({path: OUT + '/block-solved-full.png'});
            }
        }
        await solver.locator('#mcKeyboardToggle').click();
        await page.waitForTimeout(800);
        ok('The scientific keyboard opens', await solver.locator('#mcScientificCalculator').isVisible());
        const keys = await solver.locator('.mc-universal-keyboard').evaluate((e) => [Math.max(...[...e.children].map((k) => k.getBoundingClientRect().right)), e.closest('.mc-keyboard').getBoundingClientRect().right]);
        ok('All keys fit in the side column', keys[0] <= keys[1], keys.join(' of '));
        await block.screenshot({path: OUT + '/block-keyboard.png'});
        await page.locator('iframe.block-mathcelebrity-frame').first().scrollIntoViewIfNeeded();
        for (const [name, width, height] of [['mobile', 390, 844], ['tablet', 820, 1180]]) {
            const small = await session('student', {viewport: {width, height}});
            await small.goto(courseUrl);
            await openDrawer(small);
            await small.frameLocator('iframe.block-mathcelebrity-frame').first().locator('#sbox').waitFor();
            await small.waitForTimeout(1500);
            const fit = await small.frames().find((f) => f.url().startsWith(SOLVER)).evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
            ok('Fits on ' + name, fit[0] <= fit[1] + 1, fit.join(' of '));
            await shot(small, 'block-' + name);
        }
    }

    step = 'privacy';
    await page.waitForTimeout(1000);
    const own = requests.filter((r) => r.url.includes('/solver-widget.php'));
    const leak = requests.filter((r) => /Testperson|student|teacher|example\.com|PRIVATE|sesskey|MoodleSession|course\/view/i.test(r.url + r.referer + r.body));
    ok('Moodle gives only its own address to the solver', own.length > 0 && own.every((r) => r.referer === BASE + '/') && leak.length === 0, own[0]?.referer + ' leaks ' + leak.length);

    step = 'access';
    page = await session('outsider');
    await page.goto(courseUrl);
    ok('Someone who is not enrolled does not see the block', await page.locator('.block_mathcelebrity').count() === 0, page.url());

    step = 'uninstall';
    php(process.env.CLIDIR + '/uninstall_plugins.php', '--plugins=block_mathcelebrity', '--run');
    page = await session('student');
    await page.goto(courseUrl);
    ok('After uninstalling the course still works', await page.locator('.block_mathcelebrity').count() === 0 && /Private Algebra Course/.test(await page.locator('body').innerText()));
} catch (e) {
    ok('Step ' + step, false, String(e));
    page = last;
    await shot(page, 'error-' + step).catch(() => {});
    fs.writeFileSync(`${OUT}/error.txt`, String(e.stack) + '\n' + page?.url() + '\n' + (await page?.locator('body').innerText().catch(() => '')).slice(0, 5000));
}
fs.writeFileSync(`${OUT}/results.json`, JSON.stringify({moodle: MOODLE, mode: MODE, results, requests}, null, 1));
await browser.close();
process.exit(failed ? 1 : 0);
