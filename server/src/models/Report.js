import mongoose from "mongoose";

/**
 * A line a reader told us should not have been written.
 *
 * The text is copied rather than only referenced: a generated line is deleted
 * when its batch is retired, and a report about a line nobody can read any more
 * is not one we can act on.
 */
const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    affirmation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Affirmation",
      required: true,
    },
    text: { type: String, required: true },
    source: { type: String, required: true },
    locale: { type: String, default: null },
    promptVersion: { type: Number, default: null },
  },
  { timestamps: true },
);

// Reporting twice is the same report, not two.
reportSchema.index({ user: 1, affirmation: 1 }, { unique: true });

export const Report = mongoose.models.Report ?? mongoose.model("Report", reportSchema);
