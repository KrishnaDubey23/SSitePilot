import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
  type Types,
} from "mongoose";

const websiteSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    businessName: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    reportEmail: { type: String, required: true, lowercase: true, trim: true },
    githubRepositoryUrl: { type: String, trim: true },
  },
  { timestamps: true },
);

websiteSchema.index({ userId: 1, url: 1 }, { unique: true });

export type WebsiteDocument = InferSchemaType<typeof websiteSchema> & {
  _id: Types.ObjectId;
};

export const Website =
  (models.Website as Model<WebsiteDocument>) ||
  model<WebsiteDocument>("Website", websiteSchema);
