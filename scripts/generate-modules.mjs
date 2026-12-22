// Generate many small modules so the Worker bundle takes long enough to load.
// Mutator's per-mutant timeout is 5s + 1.5 * test duration; with this bundle,
// worker startup exceeds that budget and the run is cancelled mid-load.
import { mkdirSync, writeFileSync } from "node:fs";

const count = 5000;
const dir = "src/generated";
mkdirSync(dir, { recursive: true });

const imports = [];
const names = [];
for (let i = 0; i < count; i++) {
  writeFileSync(`${dir}/m${i}.ts`, `export const v${i} = ${i};\n`);
  imports.push(`import { v${i} } from "./m${i}";`);
  names.push(`v${i}`);
}
writeFileSync(
  `${dir}/many.ts`,
  `${imports.join("\n")}\nexport function count(): number { return [${names.join(", ")}].length; }\n`,
);
