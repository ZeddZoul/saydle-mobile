import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { Affirmation } from "../src/models/Affirmation.js";
import { Report } from "../src/models/Report.js";
import { User } from "../src/models/User.js";
import { sendLineReport } from "../src/services/mailer.service.js";
import { purgeAccount } from "../src/services/purge.service.js";
import { registerUser } from "./helpers.js";

vi.mock("../src/services/mailer.service.js", async (importOriginal) => ({
  ...(await importOriginal()),
  sendLineReport: vi.fn(async () => ({ delivered: true })),
}));

const app = createApp();

const line = (user, text, source = user ? "generated" : "curated") =>
  Affirmation.create({ user, text, categorySlug: "calm", locale: "en", source });

const report = (me, id) =>
  request(app).post(`/api/affirmations/${id}/report`).set("Authorization", me.auth);

beforeEach(() => sendLineReport.mockClear());

describe("reporting a line", () => {
  it("keeps the text, and tells us without saying who", async () => {
    const me = await registerUser(app);
    const own = await line(me.user.id, "I am a line that went wrong.");

    await report(me, own.id).expect(204);

    const [saved] = await Report.find({ user: me.user.id });
    expect(saved.text).toBe("I am a line that went wrong.");
    expect(sendLineReport).toHaveBeenCalledWith({
      id: own.id,
      text: "I am a line that went wrong.",
      source: "generated",
    });
  });

  it("counts a second tap as the same report", async () => {
    const me = await registerUser(app);
    const shared = await line(null, "Rest is allowed.");

    await report(me, shared.id).expect(204);
    await report(me, shared.id).expect(204);

    expect(await Report.countDocuments()).toBe(1);
    expect(sendLineReport).toHaveBeenCalledTimes(1);
  });

  it("refuses somebody else's line and the reader's own words", async () => {
    const me = await registerUser(app, { email: "a@example.com" });
    const other = await registerUser(app, { email: "b@example.com" });
    const theirs = await line(other.user.id, "Not yours to see.");
    const mine = await line(me.user.id, "My own words.", "custom");

    await report(me, theirs.id).expect(404);
    await report(me, mine.id).expect(404);
    expect(await Report.countDocuments()).toBe(0);
  });

  it("needs a signed-in reader", async () => {
    const shared = await line(null, "Rest is allowed.");
    await request(app).post(`/api/affirmations/${shared.id}/report`).expect(401);
  });

  it("goes when the account goes", async () => {
    const me = await registerUser(app);
    const shared = await line(null, "Rest is allowed.");
    await report(me, shared.id).expect(204);

    await purgeAccount(await User.findById(me.user.id));
    expect(await Report.countDocuments()).toBe(0);
  });
});
