import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
  type Types,
} from "mongoose";

const recommendationSchema = new Schema(
  {
    websiteId: {
      type: Schema.Types.ObjectId,
      ref: "Website",
      required: true,
      index: true,
    },
    issueId: {
      type: Schema.Types.ObjectId,
      ref: "Issue",
      index: true,
    },
    sourceCheck: { type: String, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    whyItMatters: { type: String, trim: true },
    aiSuggestion: { type: String, trim: true },
    businessImpact: { type: String, trim: true },
    suggestedCopyOrCode: { type: String, trim: true },
    developerStatus: {
      type: String,
      enum: ["not_sent", "sent_to_developer"],
      default: "not_sent",
      index: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
      index: true,
    },
    effort: {
      type: String,
      enum: ["small", "medium", "large"],
      default: "medium",
    },
    impact: {
      type: String,
      enum: ["traffic", "leads", "trust", "speed", "conversion"],
      default: "leads",
    },
    status: {
      type: String,
      enum: ["suggested", "accepted", "done", "dismissed"],
      default: "suggested",
      index: true,
    },
  },
  { timestamps: true },
);

export type RecommendationDocument = InferSchemaType<
  typeof recommendationSchema
> & {
  _id: Types.ObjectId;
};

export const Recommendation =
  (models.Recommendation as Model<RecommendationDocument>) ||
  model<RecommendationDocument>("Recommendation", recommendationSchema);
