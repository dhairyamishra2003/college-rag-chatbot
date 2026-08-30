import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    fileType: {
      type: String,
      required: true,
      enum: ["pdf", "docx", "txt", "application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"],
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    filePath: {
      type: String,
      default: "",
    },
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      default: null,
    },
    collectionName: {
      type: String,
      default: "General",
    },
    version: {
      type: Number,
      default: 1,
    },
    isCurrent: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ["UPLOADED", "PROCESSING", "PROCESSED", "FAILED", "DELETED"],
      default: "UPLOADED",
    },
    chunkCount: {
      type: Number,
      default: 0,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Document = mongoose.model("Document", documentSchema);
export default Document;
