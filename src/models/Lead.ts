import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
  type Types,
} from "mongoose";

const leadSchema = new Schema(
  {
    websiteId: {
      type: Schema.Types.ObjectId,
      ref: "Website",
      required: true,
      index: true,
    },
    name: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    company: { type: String, trim: true },
    businessType: { type: String, trim: true },
    serviceRequired: { type: String, trim: true },
    message: { type: String, trim: true },
    source: { type: String, default: "website", trim: true },
    analysis: {
      buyingIntent: { type: Number, min: 0, max: 100 },
      urgency: { type: Number, min: 0, max: 100 },
      budgetMention: { type: String, trim: true },
      businessSize: { type: String, trim: true },
      serviceFit: { type: Number, min: 0, max: 100 },
      timeline: { type: String, trim: true },
      leadScore: { type: Number, min: 0, max: 100, index: true },
      category: {
        type: String,
        enum: [
          "High Potential Lead",
          "Medium Potential Lead",
          "Low Potential Lead",
        ],
        index: true,
      },
      aiSummary: { type: String, trim: true },
      reason: { type: String, trim: true },
      suggestedNextAction: { type: String, trim: true },
    },
    status: {
      type: String,
      enum: ["new", "contacted", "qualified", "won", "lost"],
      default: "new",
      index: true,
    },
    capturedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export type LeadDocument = InferSchemaType<typeof leadSchema> & {
  _id: Types.ObjectId;
};

export const Lead =
  (models.Lead as Model<LeadDocument>) ||
  model<LeadDocument>("Lead", leadSchema);
