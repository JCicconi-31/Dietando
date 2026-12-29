import { afterEach, describe, expect, it, vi } from "vitest";
import { LoginSchema, RegisterSchema } from "./api-schemas";
import { createSessionToken } from "./auth";
import { logError } from "./log";
import { escapeLike } from "./prisma";
import { checkRateLimit } from "./rate-limit";
import { isCrossSiteRequest } from "./request-guard";

const request = (headers: HeadersInit) => new Request("http://app.test/api", { method: "POST", headers });

describe("isCrossSiteRequest", () => {
  it("blocks other sites and accepts the app itself", () => {
    expect(isCrossSiteRequest(request({ "sec-fetch-site": "cross-site" }))).toBe(true);
    expect(isCrossSiteRequest(request({ "sec-fetch-site": "same-site" }))).toBe(true);
    expect(isCrossSiteRequest(request({ "sec-fetch-site": "same-origin" }))).toBe(false);
  });

  it("falls back to Origin on older browsers", () => {
    expect(isCrossSiteRequest(request({ origin: "https://evil.test", host: "app.test" }))).toBe(true);
    expect(isCrossSiteRequest(request({ origin: "null", host: "app.test" }))).toBe(true);
    expect(isCrossSiteRequest(request({ origin: "https://app.test", host: "app.test" }))).toBe(false);
    expect(isCrossSiteRequest(request({}))).toBe(false);
  });
});

describe("escapeLike", () => {
  it("neutralizes SQL wildcards", () => {
    expect(escapeLike("m_r%\\")).toBe("m\\_r\\%\\\\");
    expect(escapeLike("mario@test.it")).toBe("mario@test.it");
  });
});

describe("password rules", () => {
  const register = (password: string) =>
    RegisterSchema.safeParse({ name: "Mario", email: "mario@test.it", password, healthConsent: true, ageConfirmed: true }).success;

  it("measures length after trimming and within the bcrypt limit", () => {
    expect(register("          ")).toBe(false);
    expect(register("a          ")).toBe(false);
    expect(register("à".repeat(37))).toBe(false); // 74 byte
    expect(register("a".repeat(72))).toBe(true);
    expect(LoginSchema.safeParse({ emailOrName: "mario", password: "   " }).success).toBe(false);
  });
});

describe("privacy", () => {
  const account = { name: "Mario", email: "mario@test.it", password: "password123" };

  it("refuses registration without explicit consent and age confirmation", () => {
    expect(RegisterSchema.safeParse(account).success).toBe(false);
    expect(RegisterSchema.safeParse({ ...account, healthConsent: true }).success).toBe(false);
    expect(RegisterSchema.safeParse({ ...account, healthConsent: "true", ageConfirmed: true }).success).toBe(false);
    expect(RegisterSchema.safeParse({ ...account, healthConsent: true, ageConfirmed: true }).success).toBe(true);
  });

  it("does not write query values contained in Prisma errors to the logs", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("Unique constraint: mario@test.it"), {
      name: "PrismaClientKnownRequestError",
      code: "P2002",
    });
    logError("Errore", error);
    expect(JSON.stringify(spy.mock.calls)).toContain("P2002");
    expect(JSON.stringify(spy.mock.calls)).not.toContain("mario");
    spy.mockRestore();
  });
});

describe("AUTH_SECRET", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("refuses published example values in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SECRET", "your-generated-secret-at-least-32-characters");
    expect(() => createSessionToken("u1")).toThrow(/AUTH_SECRET/);
    vi.stubEnv("AUTH_SECRET", "r".repeat(40));
    expect(createSessionToken("u1")).toContain(".");
  });
});

describe("rate limiter", () => {
  it("blocks over the limit and forgets the oldest keys when flooded", () => {
    for (let i = 0; i < 3; i++) expect(checkRateLimit("k", 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit("k", 3, 60_000).allowed).toBe(false);
    for (let i = 0; i < 10_001; i++) checkRateLimit(`flood-${i}`, 3, 60_000);
    expect(checkRateLimit("k", 3, 60_000).allowed).toBe(true);
  });
});
