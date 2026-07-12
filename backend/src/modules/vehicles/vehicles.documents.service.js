import prisma from '../../config/db.js';
import ApiError from '../../utils/ApiError.js';
import { getVehicleById } from './vehicles.service.js';

const getVehicleDocuments = async (vehicleId) => {
  await getVehicleById(vehicleId);
  return prisma.vehicleDocument.findMany({
    where: { vehicleId },
    orderBy: { uploadedAt: 'desc' },
  });
};

const createVehicleDocument = async (vehicleId, data, file) => {
  await getVehicleById(vehicleId);
  if (!file) throw new ApiError(400, 'File is required');

  const fileUrl = `/uploads/vehicles/${file.filename}`;

  return prisma.vehicleDocument.create({
    data: {
      vehicleId,
      name: data.name || file.originalname,
      type: data.type,
      fileUrl,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
    },
  });
};

const deleteVehicleDocument = async (vehicleId, docId) => {
  const doc = await prisma.vehicleDocument.findFirst({
    where: { id: docId, vehicleId },
  });
  if (!doc) throw new ApiError(404, 'Document not found');
  await prisma.vehicleDocument.delete({ where: { id: docId } });
  return doc;
};

export { getVehicleDocuments, createVehicleDocument, deleteVehicleDocument };
