import { test as setup } from "@playwright/test";

import { seedFixtures } from "./support/db";

setup("seed e2e users and recipes", async () => {
  await seedFixtures();
});
