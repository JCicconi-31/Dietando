import { afterEach, describe, expect, it, vi } from "vitest";

const { create, findFirst } = vi.hoisted(() => ({ create: vi.fn(), findFirst: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ set: vi.fn() }) }));
vi.mock("@/lib/prisma", () => ({ prisma: { user: { create, findFirst } }, escapeLike: (v: string) => v }));

import { POST } from "./route";

const register = () =>
  POST(
    new Request("http://localhost/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Mario",
        email: "mario@test.it",
        password: "password123",
        healthConsent: true,
        ageConfirmed: true,
      }),
    })
  );

describe("/api/auth/register", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("creates the account with proof of consent only while registrations are open", async () => {
    create.mockImplementation(async ({ data }) => ({ id: "u1", ...data }));

    vi.stubEnv("NEXT_PUBLIC_REGISTRATIONS_CLOSED", "true");
    expect((await register()).status).toBe(403);
    expect(create).not.toHaveBeenCalled();

    vi.stubEnv("NEXT_PUBLIC_REGISTRATIONS_CLOSED", "");
    expect((await register()).status).toBe(200);
    expect(create.mock.calls[0][0].data.healthConsentAt).toBeInstanceOf(Date);
  });
});
