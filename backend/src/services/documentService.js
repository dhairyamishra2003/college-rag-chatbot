import Document from "../models/Document.model.js";
import DocumentChunk from "../models/DocumentChunk.model.js";
import Collection from "../models/Collection.model.js";
import { extractDocumentText } from "../rag/extractor.js";
import { chunkDocumentPages } from "../rag/chunker.js";
import { generateBatchEmbeddings } from "../rag/embeddings.js";
import { vectorStore } from "../rag/vectorStore.js";
import fs from "fs";

export const documentService = {
  /**
   * Processes an uploaded document through the complete RAG pipeline.
   */
  async processDocument(documentId) {
    const doc = await Document.findById(documentId);
    if (!doc) {
      throw new Error("Document not found");
    }

    try {
      doc.status = "PROCESSING";
      doc.errorMessage = null;
      await doc.save();

      // 1. Extract text
      const pages = await extractDocumentText(doc.filePath, doc.originalName);

      // 2. Chunk text
      const rawChunks = chunkDocumentPages(pages, {
        documentId: doc._id,
        documentName: doc.originalName,
        collectionId: doc.collectionId,
        collectionName: doc.collectionName,
      });

      if (rawChunks.length === 0) {
        throw new Error("No readable text found in the document.");
      }

      // 3. Delete old vectors and chunk records for this doc
      await vectorStore.deleteDocumentChunks(doc._id);
      await DocumentChunk.deleteMany({ documentId: doc._id });

      // 4. Generate embeddings
      const textsToEmbed = rawChunks.map((c) => c.content);
      const embeddings = await generateBatchEmbeddings(textsToEmbed);

      // 5. Prepare chunk docs and vector items
      const chunkDocs = [];
      const vectorItems = [];

      for (let i = 0; i < rawChunks.length; i++) {
        const item = rawChunks[i];
        const emb = embeddings[i];

        chunkDocs.push({
          documentId: doc._id,
          documentName: doc.originalName,
          collectionId: doc.collectionId,
          collectionName: doc.collectionName,
          content: item.content,
          chunkIndex: item.chunkIndex,
          pageNumber: item.pageNumber,
          tokenCount: item.tokenCount,
          embedding: emb,
        });

        vectorItems.push({
          ...item,
          embedding: emb,
        });
      }

      // 6. Save chunks to database and vector store
      await DocumentChunk.insertMany(chunkDocs);
      await vectorStore.addChunks(vectorItems);

      // 7. Update Document status to PROCESSED
      doc.status = "PROCESSED";
      doc.chunkCount = rawChunks.length;
      await doc.save();

      // Update collection document count
      if (doc.collectionId) {
        const count = await Document.countDocuments({ collectionId: doc.collectionId, status: "PROCESSED" });
        await Collection.findByIdAndUpdate(doc.collectionId, { documentCount: count });
      }

      return doc;
    } catch (error) {
      console.error(`Document processing failed for ${doc.originalName}:`, error);
      doc.status = "FAILED";
      doc.errorMessage = error.message || "Processing failed";
      await doc.save();
      throw error;
    }
  },

  /**
   * Reprocesses an existing document.
   */
  async reprocessDocument(documentId) {
    return this.processDocument(documentId);
  },

  /**
   * Deletes a document and its vectors.
   */
  async deleteDocument(documentId) {
    const doc = await Document.findById(documentId);
    if (!doc) throw new Error("Document not found");

    // Remove from vector store and chunks
    await vectorStore.deleteDocumentChunks(doc._id);
    await DocumentChunk.deleteMany({ documentId: doc._id });

    // Remove physical file if exists
    if (doc.filePath && fs.existsSync(doc.filePath)) {
      try {
        fs.unlinkSync(doc.filePath);
      } catch (err) {
        console.warn("Could not delete file:", doc.filePath);
      }
    }

    await Document.findByIdAndDelete(documentId);

    // Update collection document count
    if (doc.collectionId) {
      const count = await Document.countDocuments({ collectionId: doc.collectionId, status: "PROCESSED" });
      await Collection.findByIdAndUpdate(doc.collectionId, { documentCount: count });
    }

    return { message: "Document deleted successfully" };
  },
};
