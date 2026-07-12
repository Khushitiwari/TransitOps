import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../../config/db.js';
import env from '../../config/env.js';
import ApiError from '../../utils/ApiError.js';
import { ROLE_LABELS } from '../../utils/constants.js';

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatarUrl: true,
  contactNumber: true,
  createdAt: true,
};

const createToken = (user) =>
  jwt.sign({ userId: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

const formatUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl,
  contactNumber: user.contactNumber,
  createdAt: user.createdAt,
});

const registerUser = async ({ name, email, password, role, contactNumber }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'Email already registered');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role, contactNumber: contactNumber || null },
    select: userSelect,
  });

  const token = createToken(user);
  return { token, user: formatUser(user) };
};

const loginUser = async ({ email, password, role }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Invalid credentials');
  }

  if (role && role !== user.role) {
    const label = ROLE_LABELS[user.role] || user.role;
    throw new ApiError(403, `This account is registered as ${label}`);
  }

  const token = createToken(user);
  return {
    token,
    user: formatUser(user),
  };
};

const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelect,
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return formatUser(user);
};

const updateProfile = async (userId, { name, contactNumber }) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(name !== undefined && { name }),
      ...(contactNumber !== undefined && { contactNumber }),
    },
    select: userSelect,
  });
  return formatUser(user);
};

const updateAvatar = async (userId, file) => {
  if (!file) throw new ApiError(400, 'Avatar file is required');
  const avatarUrl = `/uploads/avatars/${file.filename}`;
  const user = await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl },
    select: userSelect,
  });
  return formatUser(user);
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, 'User not found');

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
};

export { registerUser, loginUser, getCurrentUser, updateProfile, updateAvatar, changePassword };
