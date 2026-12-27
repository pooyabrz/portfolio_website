import { test, expect } from "@playwright/test";
import { experiments } from "../src/content/experiments";
test("preferences respect reduction, persist, pause and reset", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const root = page.locator("html"),
    settings = page.getByLabel("Motion and viewing settings");
  await expect(root).toHaveAttribute("data-motion", "Off");
  await settings.click();
  const dialog = page.getByRole("dialog", { name: "Personalize portfolio" });
  await dialog.getByRole("combobox", { name: "motion", exact: true }).selectOption("Full");
  await dialog.getByRole("combobox", { name: "view", exact: true }).selectOption("Academic");
  await dialog.getByRole("combobox", { name: "background", exact: true }).selectOption("Waves");
  await expect(page.locator("canvas.ambient")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.locator("canvas.ambient")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("Academic view")).toBeVisible();
  await settings.click();
  await dialog.getByText("Reset all preferences").click();
  await expect(root).toHaveAttribute("data-motion", "Off");
  await expect(page.getByText("Academic view")).toHaveCount(0);
});
test("research, timeline, skill links and public repositories", async ({ page }) => {
  await page.goto("/research/");
  await expect(page.locator("main")).toContainText("under review");
  await page.goto("/about/");
  await page.getByRole("button", { name: "Academic", exact: true }).click();
  await expect(page.locator(".about-timeline-item:visible")).toHaveCount(2);
  await page.getByText("Explore the skill constellation").click();
  await page.getByRole("button", { name: "Whisper" }).click();
  await expect(page.locator(".skill-map")).toContainText("YouTube Summarizer");
  await page.goto("/github/");
  await expect(page.locator(".living-card a[href^='https://github.com/']")).toHaveCount(10);
});
test("local tools handle arbitrary text and exit", async ({ page }) => {
  await page.goto("/explore/");
  await page.getByLabel("Find a topic").fill("xyznotavailable");
  await expect(page.getByRole("status")).toContainText("No matching");
  await page.getByRole("button", { name: "Terminal", exact: true }).click();
  const input = page.locator("form input");
  await input.fill("<script>");
  await input.press("Enter");
  await expect(page.getByRole("log")).toContainText("Unknown");
  await input.fill("exit");
  await input.press("Enter");
  await expect(page.getByLabel("Find a topic")).toBeVisible();
});
test("Lab search and route playback", async ({ page }) => {
  await page.goto("/lab/");
  await page.getByLabel("Search experiments").fill("sorting");
  await page.getByRole("link", { name: /Sorting/ }).click();
  await page.getByRole("button", { name: "Step", exact: true }).click();
  await expect(page.locator(".experiment")).toContainText("FRAME 2");
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.locator(".experiment")).toContainText("45 comparisons");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".experiment")).toContainText("FRAME 1 /");
});
test("new static pages load at 320 pixels without overflow or script errors", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.setViewportSize({ width: 320, height: 720 });
  for (const path of ["research", "github", "explore", ...experiments.map(([slug]) => "lab/" + slug)]) {
    const response = await page.goto("/" + path + "/");
    expect(response?.ok(), path).toBeTruthy();
    await expect(page.locator("html")).toHaveAttribute("data-motion", /Full|Off/);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      path,
    ).toBeTruthy();
  }
  expect(errors).toEqual([]);
});
test("project art opens the workflow and back navigation works", async ({ page }) => {
  await page.goto("/work/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", /Full|Off/);
  await page.locator("[data-project=demandcast] .project-visual-link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("DemandCast.");
  await page.getByRole("button", { name: /LightGBM/ }).click();
  await expect(page.locator("#implementation .living-card")).toContainText("500 M5");
  await page.goBack();
  await expect(page.getByLabel("Search projects")).toBeVisible();
});
test("pathfinding wall edits and invalid input recover on reset", async ({ page }) => {
  await page.goto("/lab/pathfinding/");
  await page.getByRole("button", { name: "Cell 1, 1", exact: true }).click();
  await expect(page.getByRole("button", { name: "Cell 1, wall", exact: true })).toBeVisible();
  await page.getByLabel("Walls", { exact: true }).fill("999");
  await expect(page.locator(".experiment [role=alert]")).toContainText("Cell numbers");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".cells button")).toHaveCount(36);
});
test("mobile menu restores focus on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 790 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.click();
  await expect(page.locator("#mobile-site-navigation nav a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});
test("storage corruption, palette preferences and theme presets", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("pb-living", "{invalid"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", /Full|Off/);
  await page.keyboard.press("Control+k");
  await page.getByRole("textbox", { name: "Search", exact: true }).fill("developer view");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Developer view")).toBeVisible();
  await page.getByRole("button", { name: "Return to default" }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "Choose accent color" }).click();
  for (const [label, key] of [
    ["Soft lavender", "lavender"],
    ["Acid lime", "lime"],
    ["Coral orange", "coral"],
    ["Monochrome", "mono"],
    ["Electric cobalt", "cobalt"],
  ]) {
    await page.getByRole("button", { name: label }).click();
    await expect(page.locator("html")).toHaveAttribute("data-accent", key);
  }
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Choose accent color" })).toBeFocused();
});
test("404 maze can be completed and reset", async ({ page }) => {
  await page.goto("/404.html");
  await page.getByText("Find a path home").click();
  const maze = page.locator(".maze");
  for (const move of ["Down", "Down", "Right", "Right", "Right", "Down"]) {
    await maze.getByRole("button", { name: move, exact: true }).click();
  }
  await expect(maze.getByRole("status")).toContainText("You made it home!");
  await maze.getByRole("button", { name: "Reset" }).click();
  await expect(maze.getByRole("status")).toContainText("Row 1, column 1");
});
test("hero motion can be triggered and stopped", async ({ page }) => {
  await page.goto("/");
  const model = page.getByRole("button", { name: "Pulse the decorative neural network" });
  await expect(model).toBeEnabled();
  await model.focus();
  await page.keyboard.press("Enter");
  await expect(model).toHaveClass(/pulse/);
  await expect(model).not.toHaveClass(/pulse/);
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(model).toBeDisabled();
});
test("critical content is available without scripts", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Pooya Barazandeh" })).toBeVisible();
    await page.getByRole("link", { name: "Explore my work" }).click();
    await expect(page.locator(".project-card")).toHaveCount(10);
    await page.goto("/research/");
    await expect(page.locator("main")).toContainText("under review");
  } finally {
    await page.close();
  }
});
