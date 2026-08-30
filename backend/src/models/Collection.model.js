import mongoose from "mongoose";

const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Collection name is required"],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      default: "",
    },
    department: {
      type: String,
      default: "General",
    },
    icon: {
      type: String,
      default: "folder",
    },
    documentCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Collection = mongoose.model("Collection", collectionSchema);
export default Collection;
