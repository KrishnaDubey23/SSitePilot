import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
  type Types,
} from "mongoose";

const scanResultSchema = new Schema(
  {
    websiteId: {
      type: Schema.Types.ObjectId,
      ref: "Website",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["queued", "running", "completed", "failed"],
      default: "queued",
      index: true,
    },
    score: { type: Number, min: 0, max: 100 },
    scores: {
      seo: { type: Number, min: 0, max: 100 },
      content: { type: Number, min: 0, max: 100 },
      health: { type: Number, min: 0, max: 100 },
      performance: { type: Number, min: 0, max: 100 },
      overall: { type: Number, min: 0, max: 100 },
    },
    summary: { type: String, trim: true },
    scannedAt: { type: Date },
    finalUrl: { type: String, trim: true },
    responseTimeMs: { type: Number, min: 0 },
    usedFallback: { type: Boolean, default: false, index: true },
    fallbackMessage: { type: String, trim: true },
    rawFindings: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

export type ScanResultDocument = InferSchemaType<typeof scanResultSchema> & {
  _id: Types.ObjectId;
};

export const ScanResult =
  (models.ScanResult as Model<ScanResultDocument>) ||
  model<ScanResultDocument>("ScanResult", scanResultSchema);
