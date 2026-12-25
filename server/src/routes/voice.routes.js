import { Router } from "express";
// Aliased: the package exports `rateLimit` as both default and named.
import rateLimiter from "express-rate-limit";
import { isTest } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/voice.controller.js";

const passthrough = (_req, _res, next) => next();

/**
 * Thirty sessions a quarter-hour is several times what anyone listens to: a
 * ceiling on a script, not on a reader. Keyed on the account rather than the
 * address, because rendering is what costs money and an account is what pays.
 */
export const sessionLimiter = ({ max = 30, enabled = !isTest } = {}) =>
  enabled
    ? rateLimiter({
        windowMs: 15 * 60 * 1000,
        max,
        keyGenerator: (req) => String(req.user._id),
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: {
          error: {
            code: "too_many_requests",
            message: "Too many sessions at once. Try again shortly.",
          },
        },
      })
    : passthrough;

export const voiceRouter = Router();

/**
 * Clips are fetched by an audio player, not by our fetch client, so the token
 * never reaches them. They are safe to serve unauthenticated: the id is a
 * Mongo id for a rendered *affirmation* — no user is attached to a clip, and
 * two readers given the same line share the same one by design.
 */
voiceRouter.get("/clip/:id", ctrl.clip);

// Same reasoning as clips: a preview belongs to a voice, not to a person, and
// the five of them are shared by everyone.
voiceRouter.get("/preview/:key", ctrl.preview);

voiceRouter.use(requireAuth);
voiceRouter.get("/preference", ctrl.getVoice);
voiceRouter.put("/preference", ctrl.setVoice);
voiceRouter.post("/session", sessionLimiter(), ctrl.session);
