import { completeness, nextSuggestions } from "../services/profile.service.js";
import { ensureSampleLine } from "../services/sampleLine.service.js";
import { resetFutureFeed, ensureFeed } from "../services/affirmation.service.js";

const serialize = (user) => ({
  profile: user.profile?.toJSON ? user.profile.toJSON() : (user.profile ?? {}),
  completeness: completeness(user),
  suggestions: nextSuggestions(user),
});

// Changing these does not change what the affirmations say, so they don't force
// the feed to be rebuilt.
const NON_CONTENT = new Set(["acquisitionSource", "dailyGoalMinutes", "streakGoal"]);

export function getProfile(req, res) {
  res.json(serialize(req.user));
}

export async function updateProfile(req, res, next) {
  try {
    let contentChanged = false;

    for (const [key, value] of Object.entries(req.body)) {
      // null clears the field; anything else sets it.
      req.user.profile[key] = value === null ? undefined : value;
      if (!NON_CONTENT.has(key)) contentChanged = true;
    }

    req.user.markModified("profile");
    await req.user.save();

    // The days scheduled ahead were generated against the old profile. Rebuild
    // the unseen future so tomorrow reflects the new signals; today is untouched.
    if (contentChanged) {
      await resetFutureFeed(req.user);
      await ensureFeed(req.user);
    }

    // One line written for them, kept forever, shown on the paywall. The single
    // deliberate exception to not spending model time on a free account — a
    // promise that Saydle will write for you is worth far less than one
    // sentence proving it. It happens here rather than at registration because
    // this is the first moment we hold both their answers and their permission
    // to use them. Not awaited: nobody should wait on a model to save a form.
    if (contentChanged) ensureSampleLine(req.user).catch(() => {});

    res.json(serialize(req.user));
  } catch (err) {
    next(err);
  }
}
