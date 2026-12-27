import { Request, Response } from "express";
import mongoose from "mongoose";
import { Service } from "../models/services.model";
import { sendResponse } from "../utils/sendResponse.utils";
import AppError from "../utils/appError.utils";

const toSlug = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

//! list all services
export const listServices = async (_req: Request, res: Response) => {
  const services = await Service.find({ isActive: true })
    .sort({ name: 1 })
    .lean();
    
  sendResponse(res, {
    message: "Services fetched successfully",
    data: services,
    statusCode: 200,
  });
};

//! create a new service
export const createService = async (req: Request, res: Response) => {
  const { name, description, price } = req.body;

  const slug = toSlug(name);
  if (await Service.findOne({ slug })) {
    throw new AppError("Service with this name already exists", 400);
  }

  const service = await Service.create({
    name: name.trim(),
    slug,
    description,
    price,
  });
  sendResponse(res, {
    message: "Service created successfully",
    data: service,
    statusCode: 201,
  });
};

//! update service
export const updateService = async (req: Request, res: Response) => {
  const { id } = req.params;
  const updateData = req.body as Partial<{
    name: string;
    description: string;
    price: number;
    isActive: boolean;
  }>;

  const service = await Service.findByIdAndUpdate(
    id,
    { $set: updateData },
    { returnDocument: "after", runValidators: true },
  );
  if (!service) {
    throw new AppError("Service not found", 404);
  }

  sendResponse(res, {
    message: "Service updated successfully",
    data: service,
    statusCode: 200,
  });
};

//! get service by id
export const getServiceById = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (typeof id !== "string") {
    throw new AppError("Invalid service ID", 400);
  }
  const service = mongoose.isValidObjectId(id)
    ? await Service.findOne({ _id: id, isActive: true }).lean()
    : await Service.findOne({ slug: id.toLowerCase(), isActive: true }).lean();

  if (!service) {
    throw new AppError("Service not found", 404);
  }

  sendResponse(res, {
    message: "Service fetched successfully",
    data: service,
    statusCode: 200,
  });
};
