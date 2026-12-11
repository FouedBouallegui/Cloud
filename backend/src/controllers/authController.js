import { successResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { createUser, login, publicUser, refresh, registerSchool } from '../services/authService.js';

export async function loginController(req, res) {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');
  const result = await login(email, password);
  if (!result) throw new ApiError(401, 'Invalid email or password');
  res.json(successResponse({ message: 'Login successful', data: result }));
}

export async function registerSchoolController(req, res) {
  const result = await registerSchool(req.body);
  if (!result) throw new ApiError(409, 'An account with this email already exists');
  res.status(201).json(successResponse({ message: 'School account created', data: result }));
}

export async function meController(req, res) {
  res.json(successResponse({ data: publicUser(req.user) }));
}

export async function registerUserController(req, res) {
  const user = await createUser(req.body);
  res.status(201).json(successResponse({
    message: 'User created',
    data: publicUser(user)
  }));
}

export async function refreshController(req, res) {
  const result = await refresh(req.body.refreshToken);
  if (!result) throw new ApiError(401, 'Re-authentication required');
  res.json(successResponse({ message: 'Token refreshed', data: result }));
}
