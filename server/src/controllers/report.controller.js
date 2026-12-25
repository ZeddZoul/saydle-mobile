import { Affirmation } from "../models/Affirmation.js";
import { Report } from "../models/Report.js";
import { sendLineReport } from "../services/mailer.service.js";
import { AppError } from "../utils/AppError.js";

/**
 * "This line shouldn't have been written."
 *
 * Google Play requires a way to flag AI-written content without leaving the
 * app. The curated bank can be reported too: a reader cannot tell which kind
 * they are looking at, and should not have to. Their own words cannot.
 */
export async function reportAffirmation(req, res, next) {
  try {
    const line = await Affirmation.findById(req.params.id);

    // Somebody else's line and no line at all are the same answer.
    const theirs = line && (!line.user || line.user.equals(req.user._id));
    if (!theirs || line.source === "custom") throw AppError.notFound("Affirmation not found.");

    const { upsertedCount } = await Report.updateOne(
      { user: req.user._id, affirmation: line._id },
      {
        $setOnInsert: {
          text: line.text,
          source: line.source,
          locale: line.locale,
          promptVersion: line.promptVersion,
        },
      },
      { upsert: true },
    );

    // Once per report, and not awaited: the report is already kept, and nobody
    // should wait on a mail provider to be told so.
    if (upsertedCount > 0) {
      req.log?.warn({ affirmationId: line.id, source: line.source }, "line reported");
      sendLineReport({ id: line.id, text: line.text, source: line.source }).catch(() => {});
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
