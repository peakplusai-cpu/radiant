import { expect, test, type Locator, type Page } from "@playwright/test";

const PHONES = [
  { name: "iPhone", width: 390, height: 844 },
  { name: "Android", width: 360, height: 800 },
] as const;

const TEXT_TYPES = new Set(["", "text", "email", "tel", "search", "password", "url", "number"]);

async function noHorizontalOverflow(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBeLessThanOrEqual(1);
}

async function fontSize(locator: Locator) {
  return locator.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
}

async function boxSize(locator: Locator) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return box!;
}

async function expectTextFields(page: Page) {
  const fields = page.locator("input, textarea, select");
  const count = await fields.count();
  const seen: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const field = fields.nth(i);
    if (!(await field.isVisible())) continue;
    const kind = await field.evaluate((el) => (el instanceof HTMLInputElement ? el.type : el.tagName.toLowerCase()));
    if (kind !== "textarea" && kind !== "select" && !TEXT_TYPES.has(kind)) continue;
    const name = (await field.getAttribute("aria-label")) || (await field.getAttribute("name")) || kind;
    seen.push(name);
    const size = await fontSize(field);
    expect(size, name).toBeGreaterThanOrEqual(16);
    const box = await boxSize(field);
    expect(box.height, name).toBeGreaterThanOrEqual(44);
    if (kind !== "textarea") expect(box.height, name).toBeLessThanOrEqual(72);
    const borderTop = await field.evaluate((el) => getComputedStyle(el).borderTopWidth);
    expect(borderTop, name).not.toBe("0px");
    if (kind === "textarea") {
      const resize = await field.evaluate((el) => getComputedStyle(el).resize);
      expect(resize).toBe("none");
    }
  }
  expect(seen.length).toBeGreaterThan(0);
}

async function expectMinFont(page: Page, selector: string) {
  const size = await fontSize(page.locator(selector).first());
  expect(size, selector).toBeGreaterThanOrEqual(12);
}

async function expectTapHeight(locator: Locator, min = 40) {
  const box = await boxSize(locator);
  expect(box.height).toBeGreaterThanOrEqual(min);
}

for (const phone of PHONES) {
  test.describe(`${phone.name} ${phone.width}x${phone.height}`, () => {
    test.use({ viewport: { width: phone.width, height: phone.height } });

    test("storefront feels like a phone app without covering checkout", async ({ page }) => {
      const manifest = await page.request.get("/manifest.webmanifest");
      expect(manifest.status()).toBe(200);
      const json = (await manifest.json()) as {
        display?: string;
        theme_color?: string;
        icons?: { src: string }[];
      };
      expect(json.display).toBe("standalone");
      expect(json.theme_color).toBe("#17807a");
      const icons = (json.icons ?? []).map((icon) => icon.src);
      expect(icons).toEqual(expect.arrayContaining(["/icon-192.png", "/icon-512.png", "/apple-touch-icon.png"]));
      for (const src of ["/icon-192.png", "/icon-512.png", "/apple-touch-icon.png"]) {
        expect((await page.request.get(src)).status(), src).toBe(200);
      }

      await page.goto("/");
      const viewport = await page.locator('meta[name="viewport"]').getAttribute("content");
      expect(viewport).toContain("viewport-fit=cover");
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#17807a");
      await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", /manifest\.webmanifest/);
      const weight = await page.locator("body").evaluate((el) => getComputedStyle(el).fontWeight);
      expect(weight).toBe("400");
      const safeArea = await page.evaluate(() =>
        [...document.styleSheets].some((sheet) => {
          try {
            return [...sheet.cssRules].some((rule) => rule.cssText.includes("safe-area-inset-bottom"));
          } catch {
            return false;
          }
        }),
      );
      expect(safeArea).toBe(true);

      await expect(page.getByRole("link", { name: /測試珍珠上衣/ })).toBeVisible();
      await noHorizontalOverflow(page);
      await expectTextFields(page);
      await expectMinFont(page, ".mast-nav");
      await expectMinFont(page, ".sortbar a");
      await expectMinFont(page, ".cats a");
      await expectMinFont(page, ".tag");
      await expectTapHeight(page.locator(".sortbar a").first());
      await expectTapHeight(page.locator(".cats a").first());
      await expectTapHeight(page.locator(".footer li a:not(.line-btn)").first());

      const floating = page.locator("a.line-btn.floating");
      await expect(floating).toBeVisible();
      await expect(floating).toHaveAccessibleName("私訊官方LINE");
      const fab = await boxSize(floating);
      expect(Math.abs(fab.width - fab.height)).toBeLessThan(2);
      expect(fab.width).toBeGreaterThanOrEqual(48);
      expect(fab.width).toBeLessThanOrEqual(56);

      await page.getByRole("link", { name: /測試珍珠上衣/ }).click();
      await expect(page.getByRole("button", { name: "加入購物袋" })).toBeVisible();
      await noHorizontalOverflow(page);
      const size = page.getByRole("radiogroup", { name: "尺寸" }).getByRole("radio", { disabled: false }).first();
      await expect(size).toBeVisible();
      await expectTapHeight(size, 44);
      await size.click();
      await page.getByRole("button", { name: "加入購物袋" }).click();
      await expect(page.locator(".bag-count")).toHaveText("(1)");

      await page.goto("/cart");
      await expect(page.getByLabel("優惠代碼")).toBeVisible();
      await expect(page.locator("a.line-btn.floating")).toBeHidden();
      await noHorizontalOverflow(page);
      await expectTextFields(page);
      await expectTapHeight(page.getByRole("button", { name: "增加" }), 44);
      await expectTapHeight(page.getByRole("button", { name: "使用" }), 44);

      await page.goto("/checkout");
      await expect(page.getByLabel("姓名")).toBeVisible();
      await expect(page.locator("a.line-btn.floating")).toBeHidden();
      await noHorizontalOverflow(page);
      await expectTextFields(page);
      await expectMinFont(page, ".field > .label");

      await page.goto("/orders");
      await expect(page.getByLabel("訂單編號")).toBeVisible();
      await noHorizontalOverflow(page);
      await expectTextFields(page);
    });
  });
}

test("desktop resting layout keeps light type and underline fields", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const weight = await page.locator("body").evaluate((el) => getComputedStyle(el).fontWeight);
  expect(weight).toBe("300");
  const search = page.getByLabel("搜尋");
  expect(await fontSize(search)).toBe(14);
  const border = await search.evaluate((el) => {
    const style = getComputedStyle(el);
    return { top: style.borderTopWidth, bottom: style.borderBottomWidth };
  });
  expect(border.top).toBe("0px");
  expect(border.bottom).toBe("1px");

  const floating = page.locator("a.line-btn.floating");
  await expect(floating).toBeVisible();
  await expect(floating.locator("span")).toBeVisible();
  const fab = await boxSize(floating);
  expect(fab.width).toBeGreaterThan(fab.height + 40);

  await page.goto("/cart");
  const cartFab = page.locator("a.line-btn.floating");
  await expect(cartFab).toBeVisible();
  const cartBox = await boxSize(cartFab);
  expect(cartBox.width).toBeGreaterThan(cartBox.height + 40);
  await page.goto("/checkout");
  await expect(page.locator("a.line-btn.floating")).toBeVisible();
});
