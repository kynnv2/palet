import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

/** Her testte: konsol hatası yok, dış adrese tek bir istek bile yok. */
const test = base.extend<{ guard: void }>({
  guard: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(String(error)));
      page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
      page.on('request', (request) => {
        if (!/^(http:\/\/localhost:4174|blob:|data:)/.test(request.url())) problems.push(request.url());
      });
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

const accentBox = (page: Page) => page.getByRole('textbox', { name: 'Ana rengin kodu' });
const verdict = (page: Page) => page.locator('.audit .verdict');
const previewColor = (page: Page, slot: string) =>
  page.locator('.window').evaluate((el, name) => el.style.getPropertyValue(`--t-${name}`), slot);

const setSlider = async (page: Page, name: string, value: number) =>
  page.getByRole('slider', { name }).fill(String(value));

test('ana renk değişince önizleme ve eklenti çıktısı anında değişir', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tek bir renk seç, gerisi uysun.');
  await accentBox(page).fill('#4FD1C5');
  expect(await previewColor(page, 'cursor')).toBe('#4FD1C5');
  await expect(page.locator('.plugin pre')).toContainText('#4FD1C5');
  await expect(verdict(page)).toContainText('hepsi geçti');
});

test('rastgele düğmesi hep geçen tema üretir; geri al ve yinele çalışır', async ({ page }) => {
  await page.goto('/');
  const name = page.getByRole('textbox', { name: 'Tema adı' });
  for (let i = 0; i < 8; i++) {
    await page.getByRole('button', { name: 'Rastgele ama güzel' }).click();
    await expect(verdict(page)).toContainText('hepsi geçti');
  }
  const last = await previewColor(page, 'background');
  for (let i = 0; i < 8; i++) await page.getByRole('button', { name: 'Geri al' }).click();
  await expect(name).toHaveValue('Granit');
  await expect(page.getByRole('button', { name: 'Geri al' })).toBeDisabled();
  for (let i = 0; i < 8; i++) await page.getByRole('button', { name: 'Yinele' }).click();
  expect(await previewColor(page, 'background')).toBe(last);
});

test('sürgü sürükleme tek geri alma adımıdır', async ({ page }) => {
  await page.goto('/');
  const before = await previewColor(page, 'background');
  for (const value of [60, 70, 80]) await setSlider(page, 'Zemin yumuşaklığı', value);
  expect(await previewColor(page, 'background')).not.toBe(before);
  await page.getByRole('button', { name: 'Geri al' }).click();
  expect(await previewColor(page, 'background')).toBe(before);
});

test('okunmayan renk gösterilir ve düzeltilir', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Kırmızı #/ }).click();
  await page.getByRole('textbox', { name: 'Renk kodu' }).fill('#5A2A2A');
  await expect(verdict(page)).toContainText('geçmedi');
  await page.getByRole('button', { name: /^Düzelt: Kırmızı/ }).first().click();
  expect(await previewColor(page, 'red')).not.toBe('#5A2A2A');
  const all = page.getByRole('button', { name: 'Hepsini düzelt' });
  if (await all.isVisible()) await all.click();
  await expect(verdict(page)).toContainText('hepsi geçti');
});

test('kilitli renk sürgülerle değişmez', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Mavi #/ }).click();
  await page.getByRole('button', { name: 'Kilitle' }).click();
  const blue = await previewColor(page, 'blue');
  const green = await previewColor(page, 'green');
  await setSlider(page, 'Canlılık', 95);
  expect(await previewColor(page, 'blue')).toBe(blue);
  expect(await previewColor(page, 'green')).not.toBe(green);
});

test('bağlantıyı açan aynı temayı görür', async ({ page, browser }) => {
  await page.goto('/');
  await accentBox(page).fill('#D45D79');
  await page.getByRole('textbox', { name: 'Tema adı' }).fill('Gül Kurusu');
  await page.getByRole('button', { name: 'Paylaş' }).click();
  const url = await page.getByRole('textbox', { name: 'Bağlantı' }).inputValue();
  const colors = await page.locator('.plugin pre').textContent();

  const other = await (await browser.newContext({ locale: 'tr-TR' })).newPage();
  await other.goto(url);
  await expect(other.getByRole('textbox', { name: 'Tema adı' })).toHaveValue('Gül Kurusu');
  expect(await other.locator('.plugin pre').textContent()).toBe(colors);
  await other.context().close();
});

test('bozuk bağlantı kullanıcıya söylenir, sayfa çalışmaya devam eder', async ({ page }) => {
  await page.goto('/#t=AQIDBAUG');
  await expect(page.getByText('Bağlantıdaki tema okunamadı')).toBeVisible();
  await expect(verdict(page)).toContainText('hepsi geçti');
});

test('paylaşım görseli iner', async ({ page }, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Paylaş' }).click();
  const button = page.getByRole('button', { name: 'Görseli indir (PNG)' });
  await expect(button).toBeEnabled();
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
  expect(download.suggestedFilename()).toBe('granit-palet.png');
  const path = info.outputPath('paylasim.png');
  await download.saveAs(path);
  const bytes = readFileSync(path);
  expect(bytes.readUInt32BE(16)).toBe(1600);
  expect(bytes.readUInt32BE(20)).toBe(900);
});

test('VS Code eklenti paketi iner', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'VS Code', exact: true }).last().click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'palet-granit.vsix indir' }).click(),
  ]);
  expect(readFileSync(await download.path()).subarray(0, 2).toString()).toBe('PK');
});

test('tema seçen kişi sonraki adımı görür ve kuruluma ulaşır', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Erguvan', exact: true }).click();
  await page.getByRole('region', { name: 'Bu temayı nerede kullanacaksın?' }).getByRole('button', { name: 'VS Code' }).click();
  await expect(page.locator('#plugin-title')).toHaveText('VS Code');
  await expect(page.locator('#plugin-title')).toBeFocused();
  await expect(page.getByRole('button', { name: 'palet-erguvan.vsix indir' })).toBeInViewport();
  await page.getByRole('button', { name: 'Temayı kur' }).click();
  await expect(page.locator('#plugins-title')).toBeInViewport();
});

test('kullanıcı kendi eklentisini ekler, sayfa yenilenince durur, siler', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Eklenti ekle' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Aracın adı').fill('Benim Aracım');
  await dialog.getByLabel('Dosya adı').fill('{{slug}}.ini');
  await dialog.getByLabel('Şablon').fill('zemin={{background.bare}}\nhata={{yokki}}');
  await expect(dialog.getByText('Tanınmayan yer tutucu: yokki')).toBeVisible();
  await dialog.getByLabel('Şablon').fill('zemin={{background.bare}}\n');
  await dialog.getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.locator('.plugin pre')).toHaveText('zemin=16181B');

  await page.reload();
  await page.getByRole('button', { name: 'Benim Aracım' }).click();
  await expect(page.locator('.plugin pre')).toHaveText('zemin=16181B');
  await expect(page.getByRole('button', { name: 'granit.ini indir' })).toBeVisible();

  await page.getByRole('button', { name: 'Düzenle', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Sil' }).click();
  await expect(page.getByRole('button', { name: 'Benim Aracım' })).toHaveCount(0);
});

test('dil değişir ve hatırlanır', async ({ page }) => {
  await page.goto('/');
  await page.locator('.lang label', { hasText: 'EN' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pick one color. The rest falls in line.');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Random, but pretty' })).toBeVisible();
});

test('yalnız klavyeyle kullanılır', async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'İçeriğe geç' })).toBeFocused();
  const hash = new URL(page.url()).hash;
  await page.keyboard.press('Enter');
  expect(new URL(page.url()).hash).toBe(hash);
  await page.getByRole('radio', { name: 'Ajan' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.window')).toHaveAttribute('data-scene', 'shell');
  const before = await previewColor(page, 'cursor');
  await page.getByRole('button', { name: 'Van Gölü' }).focus();
  await page.keyboard.press('Enter');
  expect(await previewColor(page, 'cursor')).not.toBe(before);
  await page.keyboard.press('Control+z');
  expect(await previewColor(page, 'cursor')).toBe(before);
});

for (const preset of ['Granit', 'Erguvan', 'Pamukkale', 'Kehribar']) {
  test(`erişilebilirlik taraması ve taşma: ${preset}`, async ({ page }, info) => {
    await page.goto('/');
    await page.getByRole('button', { name: preset, exact: true }).click();
    await page.getByRole('button', { name: /^Yeşil #/ }).click();
    for (const scene of ['Kabuk', 'Editör']) {
      await page.locator('.preview label', { hasText: scene }).click();
      await page.screenshot({ path: info.outputPath(`${scene}.png`), fullPage: true });
    }
    for (const summary of await page.locator('summary').all()) await summary.click();
    const { violations } = await new AxeBuilder({ page })
      // Önizleme ve renk matrisi bilerek kullanıcının temasını gösterir.
      .exclude('.window').exclude('.matrix').exclude('.sample')
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    const [content, width] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    expect(content).toBeLessThanOrEqual(width!);
  });
}
