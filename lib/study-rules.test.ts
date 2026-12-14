import { describe, expect, it } from "vitest";
import { validateDeckName } from "./study-rules";

describe("validateDeckName", () => {
  it("trims spaces around the name", () => {
    expect(validateDeckName("  Spanish  ")).toEqual({ ok: true, name: "Spanish" });
  });

  it("rejects an empty name", () => {
    expect(validateDeckName("")).toEqual({ ok: false, error: "Deck name is required" });
  });

  it("rejects a spaces-only name", () => {
    expect(validateDeckName("   ")).toEqual({ ok: false, error: "Deck name is required" });
  });

  it("accepts a name of exactly 100 characters", () => {
    const name = "a".repeat(100);
    expect(validateDeckName(name)).toEqual({ ok: true, name });
  });

  it("rejects a name of 101 characters", () => {
    expect(validateDeckName("a".repeat(101))).toEqual({
      ok: false,
      error: "Deck name must be 100 characters or fewer",
    });
  });

  it("checks the length after trimming", () => {
    const name = "a".repeat(100);
    expect(validateDeckName(`  ${name}  `)).toEqual({ ok: true, name });
  });
});
