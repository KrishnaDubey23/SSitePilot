import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
  type Types,
} from "mongoose";

const issueSchema = new Schema(
  {
    websiteId: {
      type: Schema.Types.ObjectId,
      ref: "Website",
      required: true,
      index: true,
    },
    scanResultId: {
      type: Schema.Types.ObjectId,
      ref: "ScanResult",
      index: true,
    },
    category: {
      type: String,
      enum: [
        "seo",
        "performance",
        "accessibility",
        "content",
        "conversion",
        "health",
      ],
      required: true,
      index: true,
    },
    check: { type: String, required: true, trim: true, index: true },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    pageUrl: { type: String, trim: true },
    evidence: { type: String, trim: true },
    status: {
      type: String,
      enum: ["open", "fixed", "ignored", "in_progress", "resolved"],
      default: "open",
      index: true,
    },
  },
  { timestamps: true },
);

export type IssueDocument = InferSchemaType<typeof issueSchema> & {
  _id: Types.ObjectId;
};

export const Issue =
  (models.Issue as Model<IssueDocument>) ||
  model<IssueDocument>("Issue", issueSchema);
