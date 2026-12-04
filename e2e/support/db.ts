import { PrismaClient } from "@prisma/client";

import path from "node:path";

export const testDbUrl = `file:${path.resolve("e2e/.test.db")}`;

export const db = new PrismaClient({
  datasources: { db: { url: testDbUrl } },
});

export const owner = {
  id: "e2e-owner",
  email: "owner@e2e.test",
  name: "Owner Example",
  avatar: "",
};

export const intruder = {
  id: "e2e-intruder",
  email: "intruder@e2e.test",
  name: "Intruder Example",
  avatar: "",
};

/** Mirrors the shape addRecipe writes, so the edit form loads with every required field filled */
const recipeBase = {
  author: owner.name,
  userId: owner.id,
  tags: "[]",
  ingredients: JSON.stringify([{ unit: "g", name: "farine", quantity: "200" }]),
  instructions: JSON.stringify([{ description: "Mélanger le tout." }]),
  prepTime: 10,
  cookTime: 20,
  servings: 4,
  isDefault: false,
};

export const ownedSlug = "e2e-owned-recipe";
export const privateSlug = "e2e-private-recipe";

export async function seedFixtures() {
  for (const user of [owner, intruder]) {
    await db.user.upsert({ where: { id: user.id }, update: {}, create: user });
  }

  await db.recipe.deleteMany({ where: { slug: { in: [ownedSlug, privateSlug] } } });

  await db.recipe.create({
    data: { ...recipeBase, slug: ownedSlug, title: "Recette Publique E2E", isPublic: true },
  });
  await db.recipe.create({
    data: { ...recipeBase, slug: privateSlug, title: "Recette Privee E2E", isPublic: false },
  });
}
