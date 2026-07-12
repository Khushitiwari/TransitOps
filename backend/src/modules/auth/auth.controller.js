import { sendSuccess } from '../../utils/response.js';
import * as authService from './auth.service.js';

const register = async (req, res) => {
  const result = await authService.registerUser(req.body);
  sendSuccess(res, result, 'User registered successfully', 201);
};

const login = async (req, res) => {
  const result = await authService.loginUser(req.body);
  sendSuccess(res, result, 'Login successful');
};

const getMe = async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  sendSuccess(res, user);
};

const updateMe = async (req, res) => {
  const user = await authService.updateProfile(req.user.id, req.body);
  sendSuccess(res, user, 'Profile updated');
};

const uploadAvatar = async (req, res) => {
  const user = await authService.updateAvatar(req.user.id, req.file);
  sendSuccess(res, user, 'Avatar updated');
};

const updatePassword = async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  sendSuccess(res, null, 'Password updated successfully');
};

export { register, login, getMe, updateMe, uploadAvatar, updatePassword };
