import { describe, it, expect } from "vitest";
import { SessionIdSchema } from "./session-schema";

describe("SessionIdSchema", () => {
  it.each(["3f2b9c1e-8a4d-4e7b-9f10-2c6d5a8b7e31", "k3j9x0q2mz"])("accepts %s", (id) => {
    expect(SessionIdSchema.safeParse(id).success).toBe(true);
  });

  it.each(["", "..", "a/b", "a\\b", "a%2Fb", "a?b", "a#b", "a b", "a".repeat(65)])(
    "rejects %j",
    (id) => {
      expect(SessionIdSchema.safeParse(id).success).toBe(false);
    },
  );
});
