import { describe, expect, it } from "vitest";
import { isDeckId, validateCard, validateDeckName } from "./study-rules";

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

describe("validateCard", () => {
  it("trims spaces around the front and back", () => {
    expect(validateCard("  hola  ", "  hello ")).toEqual({
      ok: true,
      front: "hola",
      back: "hello",
    });
  });

  it.each(["", "   "])("gives exactly 'Front is required' for front %j", (front) => {
    expect(validateCard(front, "hello")).toEqual({
      ok: false,
      errors: { front: "Front is required" },
    });
  });

  it.each(["", "   "])("gives 'Back is required' for back %j", (back) => {
    expect(validateCard("hola", back)).toEqual({
      ok: false,
      errors: { back: "Back is required" },
    });
  });

  it("accepts exactly 200 characters on each field", () => {
    const text = "a".repeat(200);
    expect(validateCard(text, text)).toEqual({ ok: true, front: text, back: text });
  });

  it("rejects a front of 201 characters", () => {
    expect(validateCard("a".repeat(201), "hello")).toEqual({
      ok: false,
      errors: { front: "Front must be 200 characters or fewer" },
    });
  });

  it("rejects a back of 201 characters", () => {
    expect(validateCard("hola", "a".repeat(201))).toEqual({
      ok: false,
      errors: { back: "Back must be 200 characters or fewer" },
    });
  });

  it("reports errors for both fields together", () => {
    expect(validateCard(" ", "a".repeat(201))).toEqual({
      ok: false,
      errors: {
        front: "Front is required",
        back: "Back must be 200 characters or fewer",
      },
    });
  });

  it("checks the length after trimming", () => {
    const text = "a".repeat(200);
    expect(validateCard(`  ${text}  `, ` ${text} `)).toEqual({
      ok: true,
      front: text,
      back: text,
    });
  });
});

describe("validateCard character counting", () => {
  // The database counts characters (code points), so an emoji counts as one.
  it("counts an emoji as one character", () => {
    const text = "😀".repeat(200);
    expect(validateCard(text, text)).toEqual({ ok: true, front: text, back: text });
  });

  it("rejects 201 emoji", () => {
    expect(validateCard("😀".repeat(201), "hello")).toEqual({
      ok: false,
      errors: { front: "Front must be 200 characters or fewer" },
    });
  });
});

describe("isDeckId", () => {
  it("accepts a UUID", () => {
    expect(isDeckId("3c822707-6c0c-4ffd-905c-16f683f09563")).toBe(true);
  });

  it.each(["", "not-a-uuid", "3c822707-6c0c-4ffd-905c-16f683f0956", "3c822707-6c0c-4ffd-905c-16f683f09563x"])(
    "rejects %j",
    (id) => {
      expect(isDeckId(id)).toBe(false);
    },
  );
});
