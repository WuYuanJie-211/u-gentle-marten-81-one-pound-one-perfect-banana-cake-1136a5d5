import { mkdirSync, writeFileSync, readFileSync, chmodSync, statSync } from "node:fs";

const RECIPE = `Brenda told the whole street nobody wanted homemade banana cake anymore. This one proved her wrong.

Brown the butter first: melt 1 lb (454g) butter over medium heat until amber and nutty, 5 minutes, then cool 10 minutes. Whisk 1 lb (454g) flour, 1 tsp baking soda, 1 tsp salt. Beat 1 lb (454g) sugar with the browned butter, then 1 lb (454g) eggs, one at a time. Mash 1 lb (454g) very ripe bananas, microwave 2 minutes to concentrate the flavour, and fold in. Add dry ingredients; stir only until no flour shows.

Bake in a greased 9x13 pan at 350°F (175°C) on the middle rack, 55–65 minutes, until a skewer comes out clean. Cool 20 minutes.

Variations: 1) fold in walnuts and cinnamon; 2) dark chocolate chunks.

Tips: 1) never overmix; 2) don't open the oven before 45 minutes; 3) microwave the banana mash first.

Brenda's kids caught her sneaking a third slice. She whispered, "Please don't tell anyone — this is the best banana cake I've ever had."`;

function fail(msg: string): never {
  throw new Error(msg);
}

// UTF-8 round-trip + non-empty
const bytes = Buffer.from(RECIPE, "utf8");
if (bytes.length === 0) fail("recipe is empty");
if (bytes.toString("utf8") !== RECIPE) fail("recipe is not valid UTF-8");

// Total characters (code points) must fit the 1000-character cap
const charCount = Array.from(RECIPE).length;
if (charCount > 1000) fail(`recipe is ${charCount} characters, over the 1000 cap`);

// Five one-pound (454g) ingredients, each named
const poundMarks = RECIPE.match(/1 lb \(454g\)/g) ?? [];
if (poundMarks.length !== 5) fail(`expected 5 one-pound ingredients, found ${poundMarks.length}`);
for (const ingredient of ["flour", "butter", "sugar", "eggs", "very ripe bananas"]) {
  if (!RECIPE.includes(ingredient)) fail(`missing ingredient: ${ingredient}`);
}

// Two variations
if (!RECIPE.includes("Variations:")) fail("missing variations section");
if (!RECIPE.includes("walnuts and cinnamon")) fail("missing walnut cinnamon variation");
if (!RECIPE.includes("dark chocolate chunks")) fail("missing dark chocolate variation");

// Three fail-proof tips
if (!RECIPE.includes("Tips:")) fail("missing tips section");
for (const tip of ["never overmix", "don't open the oven before 45 minutes", "microwave the banana mash first"]) {
  if (!RECIPE.includes(tip)) fail(`missing tip: ${tip}`);
}

// Baking time and temperature must be present
if (!RECIPE.includes("350°F")) fail("missing baking temperature");
if (!RECIPE.includes("55–65 minutes")) fail("missing baking time");

// Story frame must be intact: Brenda's dare up front, her whispered quote at the end
if (!RECIPE.startsWith("Brenda told the whole street")) fail("missing opening dare");
if (!RECIPE.includes('She whispered, "Please don\'t tell anyone')) fail("missing closing whispered quote");
if (RECIPE !== RECIPE.trim()) fail("recipe has leading or trailing whitespace");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", RECIPE, "utf8");
chmodSync("/output/entry.txt", 0o644);

// Re-read and assert content + permission bits
const back = readFileSync("/output/entry.txt", "utf8");
if (back !== RECIPE) fail("output content does not match the recipe");
const mode = statSync("/output/entry.txt").mode & 0o777;
if (mode !== 0o644) fail(`output mode is ${mode.toString(8)}, expected 644`);

console.log(`OK: ${charCount} characters written to /output/entry.txt (mode 644)`);
