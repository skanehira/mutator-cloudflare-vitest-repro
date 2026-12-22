import { describe, it, expect, beforeAll } from "vitest";
import { applyD1Migrations } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { add, isPositive } from "../../src/example";

beforeAll(async () => {
  await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
});

describe("example", () => {
  it("adds", () => {
    expect(add(1, 2)).toBe(3);
  });

  it("checks positive", () => {
    expect(isPositive(1)).toBe(true);
    expect(isPositive(-1)).toBe(false);
  });

  it("reads D1", async () => {
    await env.DB.prepare("INSERT INTO items (id, name) VALUES (?, ?)").bind("1", "a").run();
    const row = await env.DB.prepare("SELECT name FROM items WHERE id = ?").bind("1").first();
    expect(row?.name).toBe("a");
  });
});
