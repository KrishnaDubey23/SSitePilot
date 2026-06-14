import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
  type Types,
} from "mongoose";

const emailReportSchema = new Schema(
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
    reportSettingId: {
      type: Schema.Types.ObjectId,
      ref: "ReportSetting",
      index: true,
    },
    subject: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["queued", "sent", "failed"],
      default: "queued",
      index: true,
    },
    sentAt: { type: Date },
    snapshot: { type: Schema.Types.Mixed },
    errorMessage: { type: String, trim: true },
  },
  { timestamps: true },
);

export type EmailReportDocument = InferSchemaType<typeof emailReportSchema> & {
  _id: Types.ObjectId;
};

export const EmailReport =
  (models.EmailReport as Model<EmailReportDocument>) ||
  model<EmailReportDocument>("EmailReport", emailReportSchema);
