import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { env } from "../src/config/env.js";
import { sessionLimiter } from "../src/routes/voice.routes.js";
import { verifyAccessToken } from "../src/services/token.service.js";

const sign = (algorithm) =>
  jwt.sign({ sub: "u1" }, env.JWT_ACCESS_SECRET, {
    algorithm,
    issuer: "saydle",
    audience: "saydle-app",
    expiresIn: "5m",
  });

describe("access token algorithm", () => {
  it("accepts HS256, which is what we sign with", () => {
    expect(verifyAccessToken(sign("HS256")).sub).toBe("u1");
  });

  it("refuses a valid signature made with any other algorithm", () => {
    expect(() => verifyAccessToken(sign("HS512"))).toThrow();
  });
});

describe("voice session limiter", () => {
  it("limits per account, not per address", async () => {
    const app = express();
    app.use((req, _res, next) => {
      req.user = { _id: req.get("x-user") };
      next();
    });
    app.post("/session", sessionLimiter({ max: 2, enabled: true }), (_q, r) => r.json({}));
    const hit = (user) => request(app).post("/session").set("x-user", user);

    expect((await hit("a")).status).toBe(200);
    expect((await hit("a")).status).toBe(200);
    expect((await hit("a")).status).toBe(429);
    expect((await hit("b")).status).toBe(200);
  });
});
