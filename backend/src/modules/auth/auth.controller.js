import { sendSuccess } from '../../utils/response.js';
import * as authService from './auth.service.js';

const register = async (req, res) => {
  const user = await authService.registerUser(req.body);
  sendSuccess(res, user, 'User registered successfully', 201);
};

const login = async (req, res) => {
  const result = await authService.loginUser(req.body);
  sendSuccess(res, result, 'Login successful');
};

const getMe = async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  sendSuccess(res, user);
};

export { register, login, getMe };
