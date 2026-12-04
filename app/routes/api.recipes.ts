import type { ActionFunction, LoaderFunction } from "@remix-run/node";
import { json } from "@remix-run/node";

import { RecipeInputSchema } from "~/models";
import { authenticator } from "~/utils/auth.server";
import { getAllRecipes, addRecipe } from "~/utils/recipe-storage.server";
import type { Recipe } from "~/utils/recipes";

export const loader: LoaderFunction = async ({ request }) => {
  const user = await authenticator.isAuthenticated(request);
  const recipes = await getAllRecipes(user?.id);
  return json(recipes);
};

export const action: ActionFunction = async ({ request }) => {
  const method = request.method;

  switch (method) {
    case "POST": {
      const user = await authenticator.isAuthenticated(request);

      if (!user) {
        return json({ error: "Unauthorized" }, { status: 401 });
      }

      try {
        const rawData = await request.json();
        const validation = RecipeInputSchema.safeParse(rawData);

        if (!validation.success) {
          return json(
            {
              error: "Invalid recipe data",
              details: validation.error.format(),
            },
            { status: 400 }
          );
        }

        const recipe = {
          ...validation.data,
          author: user.name,
          userId: user.id,
        } as Recipe;
        const newRecipe = await addRecipe(recipe);
        return json(newRecipe, { status: 201 });
      } catch (error) {
        return json({ error: "Invalid JSON data" }, { status: 400 });
      }
    }

    default:
      return json({ error: "Method not allowed" }, { status: 405 });
  }
};
