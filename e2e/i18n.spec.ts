import { expect, test } from "@playwright/test";

const locales = [
  { prefix: "", lang: "fr" },
  { prefix: "/en", lang: "en" },
  { prefix: "/es", lang: "es" },
  { prefix: "/pt", lang: "pt" },
];

for (const { prefix, lang } of locales) {
  test(`${prefix || "/"} renders server-side with lang="${lang}"`, async ({
    page,
  }) => {
    await page.goto(prefix || "/");
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  });
}

test("a recipe page keeps its locale prefix", async ({ page }) => {
  await page.goto("/en/recipes/crepes-sucrees");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { name: "Crêpes sucrées" }).first()
  ).toBeVisible();
});

test("translations survive hydration", async ({ page }) => {
  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  await expect(
    page.getByRole("heading", { name: "Our best recipes" })
  ).toBeVisible();
  expect(await page.locator("body").innerText()).not.toContain("common.");
});
