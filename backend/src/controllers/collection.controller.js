import Collection from "../models/Collection.model.js";
import Document from "../models/Document.model.js";
import { DEFAULT_COLLECTIONS } from "../services/seedData.js";
import mongoose from "mongoose";

export const getCollections = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const collections = await Collection.find().sort({ name: 1 });
      if (collections.length > 0) {
        return res.status(200).json(collections);
      }
    }
    // Fallback to default collections
    res.status(200).json(DEFAULT_COLLECTIONS);
  } catch (error) {
    res.status(200).json(DEFAULT_COLLECTIONS);
  }
};

export const createCollection = async (req, res, next) => {
  try {
    const { name, description, department, icon } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Collection name is required." });
    }

    if (mongoose.connection.readyState === 1) {
      const existing = await Collection.findOne({ name: name.trim() });
      if (existing) {
        return res.status(400).json({ message: "A collection with this name already exists." });
      }

      const collection = await Collection.create({
        name: name.trim(),
        description,
        department: department || "General",
        icon: icon || "folder",
      });

      return res.status(201).json(collection);
    }

    const mockCol = {
      _id: "col_" + Date.now(),
      name: name.trim(),
      description,
      department: department || "General",
      icon: icon || "folder",
      documentCount: 0,
    };
    DEFAULT_COLLECTIONS.push(mockCol);
    res.status(201).json(mockCol);
  } catch (error) {
    next(error);
  }
};

export const updateCollection = async (req, res, next) => {
  try {
    const { name, description, department, icon } = req.body;
    if (mongoose.connection.readyState === 1) {
      const collection = await Collection.findByIdAndUpdate(
        req.params.id,
        { name, description, department, icon },
        { new: true }
      );
      return res.status(200).json(collection);
    }
    res.status(200).json({ _id: req.params.id, name, description, department, icon });
  } catch (error) {
    next(error);
  }
};

export const deleteCollection = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      await Collection.findByIdAndDelete(req.params.id);
      await Document.updateMany({ collectionId: req.params.id }, { collectionId: null, collectionName: "General" });
    }
    res.status(200).json({ message: "Collection deleted successfully" });
  } catch (error) {
    next(error);
  }
};
