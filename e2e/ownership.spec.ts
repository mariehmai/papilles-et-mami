import { expect, test } from "@playwright/test";

import { intruder, owner, ownedSlug, privateSlug } from "./support/db";
import { sessionCookie } from "./support/session";

async function asUser(context: typeof owner, baseURL: string) {
  const cookie = await sessionCookie(context);
  return {
    name: cookie.slice(0, cookie.indexOf("=")),
    value: cookie.slice(cookie.indexOf("=") + 1),
    url: baseURL,
  };
}

test.describe("recipe edit page", () => {
  test("owner sees the edit form", async ({ page, context, baseURL }) => {
    await context.addCookies([await asUser(owner, baseURL!)]);
    await page.goto(`/recipes/edit/${ownedSlug}`);
    await expect(page.locator('input[name="title"]')).toHaveValue(
      "Recette Publique E2E"
    );
  });

  test("non-owner gets a 404", async ({ page, context, baseURL }) => {
    await context.addCookies([await asUser(intruder, baseURL!)]);
    const response = await page.goto(`/recipes/edit/${ownedSlug}`);
    expect(response?.status()).toBe(404);
  });

  test("logged-out visitor ends on the login page", async ({ page }) => {
    await page.goto(`/recipes/edit/${ownedSlug}`);
    await expect(page).toHaveURL(/\/login$/);
  });

  test("owner can rename a recipe and the change sticks", async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([await asUser(owner, baseURL!)]);
    await page.goto(`/recipes/edit/${ownedSlug}`);
    await page.locator('input[name="title"]').fill("Recette Renommee E2E");
    await page.getByRole("button", { name: /Mettre à jour/ }).click();
    await expect(page).toHaveURL(new RegExp(`/recipes/${ownedSlug}$`));
    await expect(
      page.getByRole("heading", { name: "Recette Renommee E2E" }).first()
    ).toBeVisible();

    await page.goto(`/recipes/edit/${ownedSlug}`);
    await page.locator('input[name="title"]').fill("Recette Publique E2E");
    await page.getByRole("button", { name: /Mettre à jour/ }).click();
    await expect(page).toHaveURL(new RegExp(`/recipes/${ownedSlug}$`));
  });
});

test.describe("private recipes", () => {
  test("owner can open their private recipe", async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([await asUser(owner, baseURL!)]);
    const response = await page.goto(`/recipes/${privateSlug}`);
    expect(response?.status()).toBe(200);
  });

  test("logged-out visitor gets a 404", async ({ page }) => {
    const response = await page.goto(`/recipes/${privateSlug}`);
    expect(response?.status()).toBe(404);
  });

  test("another signed-in user gets a 404", async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([await asUser(intruder, baseURL!)]);
    const response = await page.goto(`/recipes/${privateSlug}`);
    expect(response?.status()).toBe(404);
  });

  test("private recipes stay out of the public list", async ({ request }) => {
    const slugs = (await (await request.get("/api/recipes")).json()).map(
      (r: { slug: string }) => r.slug
    );
    expect(slugs).toContain(ownedSlug);
    expect(slugs).not.toContain(privateSlug);
  });
});
