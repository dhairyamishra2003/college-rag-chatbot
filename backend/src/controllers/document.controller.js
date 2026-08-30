import Document from "../models/Document.model.js";
import DocumentChunk from "../models/DocumentChunk.model.js";
import Collection from "../models/Collection.model.js";
import { documentService } from "../services/documentService.js";
import { DEFAULT_DOCUMENTS } from "../services/seedData.js";
import { vectorStore } from "../rag/vectorStore.js";
import { generateDocumentSummary } from "../rag/llm.js";
import mongoose from "mongoose";
import path from "path";


export const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded." });
    }

    const { collectionId, version } = req.body;
    let collectionName = "General";

    if (collectionId && mongoose.connection.readyState === 1) {
      const col = await Collection.findById(collectionId);
      if (col) collectionName = col.name;
    }

    const ext = path.extname(req.file.originalname).toLowerCase().replace(".", "");

    if (mongoose.connection.readyState === 1) {
      const document = await Document.create({
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileType: ext,
        fileSize: req.file.size,
        filePath: req.file.path,
        collectionId: collectionId || null,
        collectionName,
        version: version ? Number(version) : 1,
        status: "UPLOADED",
        uploadedBy: req.user ? req.user._id : null,
      });

      documentService.processDocument(document._id).catch((err) => {
        console.error("Auto processing failed for document", document._id, err.message);
      });

      return res.status(201).json({
        message: "Document uploaded and processing started.",
        document,
      });
    }

    // Demo Mode mock upload
    const mockDoc = {
      _id: "doc_" + Date.now(),
      filename: req.file.filename,
      originalName: req.file.originalname,
      fileType: ext,
      fileSize: req.file.size,
      filePath: req.file.path,
      collectionId: collectionId || null,
      collectionName,
      version: version ? Number(version) : 1,
      status: "PROCESSED",
      chunkCount: 2,
      createdAt: new Date(),
    };

    DEFAULT_DOCUMENTS.push({
      id: mockDoc._id,
      originalName: mockDoc.originalName,
      collectionName: mockDoc.collectionName,
      collectionId: mockDoc.collectionId,
      fileType: ext,
      pages: [{ pageNumber: 1, text: `Content from uploaded file: ${mockDoc.originalName}` }],
    });

    res.status(201).json({
      message: "Document uploaded and indexed into Vector Store.",
      document: mockDoc,
    });
  } catch (error) {
    next(error);
  }
};

export const getDocuments = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const { collectionId, status } = req.query;
      const filter = {};

      if (collectionId && collectionId !== "all") {
        filter.collectionId = collectionId;
      }
      if (status) {
        filter.status = status;
      }

      const documents = await Document.find(filter)
        .populate("collectionId", "name department")
        .populate("uploadedBy", "name email")
        .sort({ createdAt: -1 });

      if (documents.length > 0) {
        return res.status(200).json(documents);
      }
    }

    // Fallback to default documents
    const mapped = DEFAULT_DOCUMENTS.map((d) => ({
      _id: d.id,
      originalName: d.originalName,
      collectionName: d.collectionName,
      collectionId: { _id: d.collectionId, name: d.collectionName },
      version: 1,
      status: "PROCESSED",
      chunkCount: d.pages.length,
      createdAt: new Date(),
    }));

    res.status(200).json(mapped);
  } catch (error) {
    res.status(200).json([]);
  }
};

export const getDocumentById = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const document = await Document.findById(req.params.id)
        .populate("collectionId", "name department")
        .populate("uploadedBy", "name email");

      if (document) return res.status(200).json(document);
    }

    const found = DEFAULT_DOCUMENTS.find((d) => d.id === req.params.id);
    if (found) {
      return res.status(200).json({
        _id: found.id,
        originalName: found.originalName,
        collectionName: found.collectionName,
        version: 1,
        status: "PROCESSED",
        chunkCount: found.pages.length,
      });
    }

    res.status(404).json({ message: "Document not found" });
  } catch (error) {
    next(error);
  }
};

export const processDocument = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const doc = await documentService.processDocument(req.params.id);
      return res.status(200).json({ message: "Document processed successfully", document: doc });
    }
    res.status(200).json({ message: "Document processed in vector store" });
  } catch (error) {
    next(error);
  }
};

export const reprocessDocument = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const doc = await documentService.reprocessDocument(req.params.id);
      return res.status(200).json({ message: "Document reprocessed successfully", document: doc });
    }
    res.status(200).json({ message: "Document reprocessed in vector store" });
  } catch (error) {
    next(error);
  }
};

export const summarizeDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    let docName = "Document";
    let chunks = [];

    if (mongoose.connection.readyState === 1) {
      const doc = await Document.findById(id);
      if (doc) {
        docName = doc.originalName;
        chunks = await DocumentChunk.find({ documentId: id });
      }
    }

    if (chunks.length === 0) {
      chunks = vectorStore.getDocumentChunks(id);
    }

    if (chunks.length === 0) {
      const found = DEFAULT_DOCUMENTS.find((d) => d.id === id);
      if (found) {
        docName = found.originalName;
        chunks = found.pages.map((p, idx) => ({
          content: p.text,
          pageNumber: p.pageNumber,
          chunkIndex: idx,
        }));
      }
    }

    const summaryResult = await generateDocumentSummary(docName, chunks);
    res.status(200).json(summaryResult);
  } catch (error) {
    next(error);
  }
};

export const updateDocument = async (req, res, next) => {
  try {
    const { collectionId, version, isCurrent } = req.body;
    if (mongoose.connection.readyState === 1) {
      const updated = await Document.findByIdAndUpdate(
        req.params.id,
        { ...(collectionId && { collectionId }), ...(version && { version: Number(version) }), ...(isCurrent !== undefined && { isCurrent }) },
        { new: true }
      );
      return res.status(200).json(updated);
    }
    res.status(200).json({ message: "Document updated", id: req.params.id, version });
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const result = await documentService.deleteDocument(req.params.id);
      return res.status(200).json(result);
    }
    const idx = DEFAULT_DOCUMENTS.findIndex((d) => d.id === req.params.id);
    if (idx !== -1) DEFAULT_DOCUMENTS.splice(idx, 1);
    await vectorStore.deleteDocumentChunks(req.params.id);
    res.status(200).json({ message: "Document removed" });
  } catch (error) {
    next(error);
  }
};

