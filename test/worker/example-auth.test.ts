import { describe, it, expect, beforeAll } from "vitest";
import { applyD1Migrations } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { add, isPositive } from "../../src/example";

beforeAll(async () => {
  await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
});

describe("example auth", () => {
  it("uses the example functions", () => {
    expect(add(2, 3)).toBe(5);
    expect(isPositive(0)).toBe(false);
  });

  it("reads an empty table", async () => {
    const row = await env.DB.prepare("SELECT COUNT(*) AS count FROM items").first();
    expect(row?.count).toBe(0);
  });
});
