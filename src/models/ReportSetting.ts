import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
  type Types,
} from "mongoose";

const reportSettingSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    websiteId: {
      type: Schema.Types.ObjectId,
      ref: "Website",
      required: true,
      index: true,
    },
    recipientEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    cadence: {
      type: String,
      enum: ["daily", "weekly", "monthly"],
      default: "weekly",
    },
    scanFrequency: {
      type: String,
      enum: ["manual", "daily", "weekly", "monthly"],
      default: "weekly",
    },
    enabled: { type: Boolean, default: true },
    dailyReportEnabled: { type: Boolean, default: true },
    weeklyReportEnabled: { type: Boolean, default: true },
    leadAlertsEnabled: { type: Boolean, default: true },
    includeSections: {
      type: [String],
      default: ["summary", "issues", "recommendations", "leads"],
    },
  },
  { timestamps: true },
);

reportSettingSchema.index({ userId: 1, websiteId: 1 }, { unique: true });

export type ReportSettingDocument = InferSchemaType<
  typeof reportSettingSchema
> & {
  _id: Types.ObjectId;
};

export const ReportSetting =
  (models.ReportSetting as Model<ReportSettingDocument>) ||
  model<ReportSettingDocument>("ReportSetting", reportSettingSchema);
