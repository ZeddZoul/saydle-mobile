import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { Affirmation } from "../src/models/Affirmation.js";
import { User } from "../src/models/User.js";
import {
  flushReplenish,
  replenish,
  scheduleReplenish,
} from "../src/services/affirmation.service.js";
import { flushRefills, getLibrary, scheduleRefill } from "../src/services/library.service.js";
import { generateForLibrary } from "../src/services/libraryGeneration.js";
import { ensureSampleLine } from "../src/services/sampleLine.service.js";
import { generateAffirmations } from "../src/services/vertex.service.js";
import { entitle, registerUser } from "./helpers.js";

/**
 * Nothing personal reaches a third-party AI without an explicit yes.
 *
 * Both providers are mocked and what is asserted is that they were never
 * called: Google for anything at all, ElevenLabs for any line that is the
 * reader's own.
 */
const fetchMock = vi.fn();
vi.stubGlobal("fetch", (...args) => fetchMock(...args));

vi.mock("../src/services/vertex.service.js", async (importOriginal) => ({
  ...(await importOriginal()),
  generateAffirmations: vi.fn(),
}));

vi.mock("../src/config/env.js", async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, env: { ...actual.env, AI_ENABLED: true, ELEVENLABS_API_KEY: "k" } };
});

const app = createApp();

/** A paying reader who answered the question this way (null: never asked). */
const reader = async (aiConsent) => {
  const me = await registerUser(app);
  const user = await User.findById(me.user.id);
  await entitle(user);
  user.preferences.aiConsent = aiConsent;
  await user.save();
  return { me, user };
};

const line = (user, text) =>
  Affirmation.create({
    user: user?._id ?? null,
    text,
    textKey: text.toLowerCase(),
    categorySlug: "calm",
    locale: "en",
    source: user ? "generated" : "curated",
  });

const settle = async () => {
  await flushReplenish();
  await flushRefills();
};

beforeEach(() => {
  generateAffirmations.mockReset();
  generateAffirmations.mockResolvedValue([
    { text: "I can begin before I feel ready.", categorySlug: "calm" },
  ]);
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({
    ok: true,
    arrayBuffer: async () => new TextEncoder().encode("ID3").buffer,
  });
});

describe.each([
  ["said no", false],
  ["was never asked", null],
])("a premium reader who %s", (_label, answer) => {
  it("is never written for, by any path", async () => {
    const { user } = await reader(answer);

    await scheduleReplenish(user);
    await replenish(user);
    await scheduleRefill(user);
    await generateForLibrary(user, 5);
    await ensureSampleLine(user, { force: true });
    await settle();

    expect(generateAffirmations).not.toHaveBeenCalled();
  });

  it("still has a library, from the curated bank", async () => {
    const { user } = await reader(answer);
    await line(null, "Rest is allowed.");

    const page = await getLibrary(user);
    expect(page.affirmations.map((a) => a.text)).toEqual(["Rest is allowed."]);
  });

  it("hears the shared bank in our voices, and their own lines on the device", async () => {
    const { me, user } = await reader(answer);
    const own = await line(user, "I left the church and I am whole.");
    const shared = await line(null, "Rest is allowed.");

    const res = await request(app)
      .post("/api/voice/session")
      .set("Authorization", me.auth)
      .send({ affirmationIds: [String(own._id), String(shared._id)] });

    expect(res.body.lines[0].clipId).toBeNull();
    expect(res.body.lines[1].clipId).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].body).not.toMatch(/church/);
  });
});

describe("the choice itself", () => {
  const patch = (me, path, body) =>
    request(app).patch(path).set("Authorization", me.auth).send(body);

  it("sends nothing at sign-up, then writes once there is a yes and an answer", async () => {
    const me = await registerUser(app);
    await settle();
    expect(generateAffirmations).not.toHaveBeenCalled();

    await patch(me, "/api/preferences", { aiConsent: true }).expect(200);
    await patch(me, "/api/profile", { goal: "Finish my degree" }).expect(200);

    await vi.waitFor(async () => {
      expect((await User.findById(me.user.id)).sampleLine).toBeTruthy();
    });
  });

  it("records when it was made, and can be withdrawn", async () => {
    const { me, user } = await reader(null);

    await patch(me, "/api/preferences", { aiConsent: true }).expect(200);
    await settle();
    const agreed = await User.findById(user._id);
    expect(agreed.preferences.aiConsent).toBe(true);
    expect(agreed.preferences.aiConsentAt).toBeInstanceOf(Date);

    await patch(me, "/api/preferences", { aiConsent: false }).expect(200);
    await settle();
    generateAffirmations.mockClear();
    await scheduleReplenish(await User.findById(user._id));
    await settle();
    expect(generateAffirmations).not.toHaveBeenCalled();
  });

  it("takes only a real yes or no", async () => {
    const me = await registerUser(app);
    await patch(me, "/api/preferences", { aiConsent: "yes" }).expect(400);
  });
});
