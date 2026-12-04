import { expect, test } from "@playwright/test";

import { intruder, ownedSlug, privateSlug } from "./support/db";
import { sessionCookie } from "./support/session";

const payload = {
  title: "Should Never Land",
  ingredients: [{ unit: "g", name: "farine", quantity: "200" }],
  instructions: [{ description: "Mélanger." }],
  tags: [],
};

test.describe("writes without a session", () => {
  test("POST /api/recipes is rejected", async ({ request }) => {
    expect((await request.post("/api/recipes", { data: payload })).status()).toBe(401);
  });

  test("PUT /api/recipes/:slug is rejected", async ({ request }) => {
    expect(
      (await request.put(`/api/recipes/${ownedSlug}`, { data: payload })).status()
    ).toBe(401);
  });

  test("DELETE /api/recipes/:slug is rejected", async ({ request }) => {
    expect((await request.delete(`/api/recipes/${ownedSlug}`)).status()).toBe(401);
  });

  test("GET of a private recipe is a 404", async ({ request }) => {
    expect((await request.get(`/api/recipes/${privateSlug}`)).status()).toBe(404);
  });
});

test.describe("writes as a signed-in non-owner", () => {
  test("PUT and DELETE both 404", async ({ playwright, baseURL }) => {
    const context = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { cookie: await sessionCookie(intruder) },
    });

    expect(
      (await context.put(`/api/recipes/${ownedSlug}`, { data: payload })).status()
    ).toBe(404);
    expect((await context.delete(`/api/recipes/${ownedSlug}`)).status()).toBe(404);

    await context.dispose();
  });
});

test("the recipe survived every rejected write", async ({ request }) => {
  const recipe = await (await request.get(`/api/recipes/${ownedSlug}`)).json();
  expect(recipe.title).toBe("Recette Publique E2E");
});
