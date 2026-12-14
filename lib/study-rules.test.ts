import { describe, expect, it } from "vitest";
import {
  isUuid,
  nextBox,
  orderForStudy,
  validateCard,
  validateDeckName,
} from "./study-rules";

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

describe("isUuid", () => {
  it("accepts a UUID", () => {
    expect(isUuid("3c822707-6c0c-4ffd-905c-16f683f09563")).toBe(true);
  });

  it.each(["", "not-a-uuid", "3c822707-6c0c-4ffd-905c-16f683f0956", "3c822707-6c0c-4ffd-905c-16f683f09563x"])(
    "rejects %j",
    (id) => {
      expect(isUuid(id)).toBe(false);
    },
  );
});

describe("nextBox", () => {
  it("moves a card in box 2 answered correctly to box 3", () => {
    expect(nextBox(2, true)).toBe(3);
  });

  it("keeps a card in box 5 answered correctly in box 5", () => {
    expect(nextBox(5, true)).toBe(5);
  });

  it.each([
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
  ])("moves a correct card from box %i up to box %i", (box, expected) => {
    expect(nextBox(box, true)).toBe(expected);
  });

  it("sends a card in box 4 answered wrong back to box 1", () => {
    expect(nextBox(4, false)).toBe(1);
  });

  it.each([1, 2, 3, 4, 5])("sends a wrong card from box %i back to box 1", (box) => {
    expect(nextBox(box, false)).toBe(1);
  });
});

describe("orderForStudy", () => {
  const card = (id: string, box: number, createdAt = "2026-12-01T10:00:00.000Z") => ({
    id,
    box,
    createdAt,
  });

  it("puts the box-1 card next when given cards in boxes 3, 1, 2", () => {
    const ordered = orderForStudy([card("c3", 3), card("c1", 1), card("c2", 2)]);
    expect(ordered[0].id).toBe("c1");
  });

  it("sorts by box from lowest to highest", () => {
    const ordered = orderForStudy([card("c5", 5), card("c3", 3), card("c1", 1), card("c4", 4)]);
    expect(ordered.map((c) => c.id)).toEqual(["c1", "c3", "c4", "c5"]);
  });

  it("breaks ties in the same box by createdAt, oldest first", () => {
    const ordered = orderForStudy([
      card("newest", 2, "2026-12-03T09:00:00.000Z"),
      card("oldest", 2, "2026-12-01T09:00:00.000Z"),
      card("box1", 1, "2026-12-05T09:00:00.000Z"),
      card("middle", 2, "2026-12-02T09:00:00.000Z"),
    ]);
    expect(ordered.map((c) => c.id)).toEqual(["box1", "oldest", "middle", "newest"]);
  });

  it("reads timestamps in the format the database returns", () => {
    const ordered = orderForStudy([
      card("later", 1, "2026-12-14T10:00:01.5+00:00"),
      card("earlier", 1, "2026-12-14T10:00:00.123456+00:00"),
    ]);
    expect(ordered.map((c) => c.id)).toEqual(["earlier", "later"]);
  });

  it("leaves its input unchanged", () => {
    const input = [card("c3", 3), card("c1", 1), card("c2", 2)];
    orderForStudy(input);
    expect(input.map((c) => c.id)).toEqual(["c3", "c1", "c2"]);
  });

  it("handles an empty list", () => {
    expect(orderForStudy([])).toEqual([]);
  });
});
