import { test, expect } from '@playwright/test';

test.use({hasTouch: true, reducedMotion: 'reduce'});
for (const mode of ['tour', 'demo'] as const) {
  test('Bottom player · '+ mode +' · countdown freezes, resumes and respects scene speed', async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.clock.install();
    await page.goto('/?model=enterprise');
    const id = (n:string) => page.getByTestId('pb-'+n);
    await id('lang-en').tap();
    await id(mode === 'tour' ? 'tour-start' : 'start-demo').tap();
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
    const prefix = mode === 'tour' ? 'tour-' : '';
    const play = id(mode === 'tour' ? 'tour-play' : 'pause');
    const speed = id(prefix+'speed');
    const menu = id(mode === 'tour' ? 'tour-menu' : 'jump');
    const pane = page.locator('[data-playback-scroll]');
    await speed.selectOption('7000');
    await expect(id('duration')).toContainText(mode === 'tour' ? '70s' : '140s');
    await play.tap();
    await page.clock.runFor(3200);
    await expect(id('countdown')).toHaveAttribute('data-seconds','4');
    await play.tap();
    await page.clock.runFor(10000);
    await expect(id('countdown')).toContainText('Paused');
    await expect(id('countdown')).toHaveAttribute('data-seconds','4');
    await play.tap();
    await page.clock.runFor(3900);
    await expect(menu).toHaveValue('1');
    await play.tap();
    await speed.selectOption(mode === 'tour' ? '15000' : '12000');
    await expect(id('countdown')).toHaveAttribute('data-seconds',mode === 'tour' ? '15' : '12');

    for (const width of [320,390,1280]) {
      await page.setViewportSize({width,height:720});
      for (const zoom of [1,2]) {
        await page.evaluate(z => document.documentElement.style.zoom = String(z), zoom);
        const dock = id('playback-dock');
        const before = (await dock.boundingBox())!;
        await pane.evaluate(el => { el.scrollTop = el.scrollHeight; });
        const after = (await dock.boundingBox())!;
        expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
        expect(after.y + after.height).toBeCloseTo(720,0);
        const content = (await pane.boundingBox())!;
        expect(content.y + content.height).toBeLessThanOrEqual(after.y + 1);
        expect(content.height).toBeGreaterThan(220);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
        await expect(play).toBeInViewport({ratio:0.98});
        await expect(menu).toBeInViewport({ratio:0.95});
        const sceneWidth = (await menu.boundingBox())!.width / zoom;
        const speedWidth = (await speed.boundingBox())!.width / zoom;
        expect(speedWidth).toBeLessThanOrEqual(72);
        expect(speedWidth).toBeGreaterThanOrEqual(40);
        expect(sceneWidth).toBeGreaterThanOrEqual(120);
        if (width / zoom <= 242) {
          // At high zoom the whole first row is available for the current scene.
          const settingsWidth = (await menu.locator('..').boundingBox())!.width / zoom;
          expect(sceneWidth).toBeCloseTo(settingsWidth, 0);
        } else if (width <= 390 && mode === 'tour') {
          expect(sceneWidth).toBeGreaterThan(width - 98);
        }
        await expect(id(prefix+'next')).toBeInViewport({ratio:0.98});
      }
    }
  });
}

for (const lang of ['ja', 'en'] as const) {
  test('Continuous demo · '+lang+' · reaches the visible graph and ends with independent manual state', async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.clock.install();
    await page.goto('/?model=enterprise');
    const id = (n:string) => page.getByTestId('pb-'+n);
    await id('lang-'+lang).tap();
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
    await id('start-play').tap();
    const menu = id('jump'), demo = id('demo'), pane = page.locator('[data-playback-scroll]');
    await expect(demo).toHaveAttribute('data-status','running');
    await expect(id('duration')).toContainText('140');
    for (let i = 1; i <= 15; i++) {
      await page.clock.runFor(7000);
      await expect(menu).toHaveValue(String(i));
      if (i === 6) {
        const figure = page.getByTestId('circle-figure');
        await expect(figure.locator('figcaption')).toBeInViewport({ratio:.98});
        const labels = figure.locator('.circle-cell:visible .circle-mobile-ring');
        await expect(labels).toHaveCount(5);
        await expect(labels.nth(0)).toBeInViewport({ratio:.98});
        await expect(labels.nth(1)).toBeInViewport({ratio:.98});
        await expect(figure.getByTestId('circle-purpose').locator('span')).toBeInViewport({ratio:.98});
        await expect(demo).toHaveAttribute('data-status','running');
      }
    }
    await expect(demo).toHaveAttribute('data-stage','timeline');
    await expect(id('trend-actions')).toBeInViewport({ratio:0.9});
    await expect(demo).toHaveAttribute('data-status','running');
    expect(await id('trend-actions').evaluate(e => e.contains(document.activeElement))).toBe(false);
    await id('pause').tap();
    await pane.evaluate(el => { el.scrollTop = 0; });
    await page.clock.runFor(14000);
    expect(await pane.evaluate(el => el.scrollTop)).toBe(0);
    await expect(menu).toHaveValue('15');
    await id('pause').tap();
    await page.clock.runFor(1000);
    expect(await pane.evaluate(el => el.scrollTop)).toBe(0);
    await page.clock.runFor(6000);
    for(let i=17; i<=20; i++) {
      await page.clock.runFor(7000);
      await expect(menu).toHaveValue(String(i));
    }
    await expect(demo).toHaveAttribute('data-status','completed');
    await id('switch').tap();
    await id('open-UC-013').tap();
    await expect(id('consult-try')).toBeVisible();
    await expect(id('consult-dialogue')).toHaveCount(0);
    await expect(page.getByTestId('sheet-contents')).toHaveCount(0);
  });
}
