
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll
} from "vitest";

import request from "supertest";
import type { Express } from "express";

describe("BEAST Performance API integration", () => {
  let app: Express;

  beforeAll(async () => {
    process.env.DATABASE_URL ??=
      "postgresql://test:test@localhost:5432/beast_test";

    process.env.NODE_ENV = "test";

    const application = await import("../../src/app.js");

    app = application.default;
  });

  afterAll(() => {
    // No database connection is opened by these HTTP tests.
  });

  it("responds to the liveness endpoint", async () => {
    const response = await request(app)
      .get("/health/live")
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe("alive");
    expect(response.body.service).toBe(
      "BEAST Performance and Accountability Engine"
    );
    expect(response.body.timestamp).toBeDefined();
  });

  it("responds to the readiness endpoint", async () => {
    const response = await request(app)
      .get("/health/ready")
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe("ready");
    expect(response.body.service).toBe(
      "BEAST Performance and Accountability Engine"
    );
  });

  it("exposes the registered API divisions", async () => {
    const response = await request(app)
      .get("/api/v1/")
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.apiVersion).toBe("v1");

    expect(
      response.body.divisions
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: "/performance"
        })
      ])
    );
  });

  it("returns a structured response for an unknown endpoint", async () => {
    const response = await request(app)
      .get("/api/v1/nonexistent-division")
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe(
      "RESOURCE_NOT_FOUND"
    );
    expect(response.body.error.message).toBeDefined();
  });

  it("returns a request identifier in the response", async () => {
    const response = await request(app)
      .get("/health/live")
      .expect(200);

    expect(response.headers["x-request-id"]).toBeDefined();
  });

  it("accepts a supplied request identifier", async () => {
    const requestId = "beast-integration-test-001";

    const response = await request(app)
      .get("/health/live")
      .set("x-request-id", requestId)
      .expect(200);

    expect(response.headers["x-request-id"]).toBe(
      requestId
    );
  });

  it("does not expose the Express technology header", async () => {
    const response = await request(app)
      .get("/health/live")
      .expect(200);

    expect(response.headers["x-powered-by"]).toBeUndefined();
  });

  it("returns JSON for health endpoints", async () => {
    const response = await request(app)
      .get("/health/live")
      .expect(200);

    expect(response.headers["content-type"]).toMatch(
      /application\/json/
    );
  });

  it("rejects unsupported HTTP methods on the health endpoint", async () => {
    await request(app)
      .post("/health/live")
      .expect(404);
  });

  it("keeps API discovery separate from performance routes", async () => {
    const response = await request(app)
      .get("/api/v1/")
      .expect(200);

    expect(response.body.apiVersion).toBe("v1");

    expect(
      response.body.divisions
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: "/performance"
        })
      ])
    );
  });
});
