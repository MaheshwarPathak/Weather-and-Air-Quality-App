import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { authService } from '../services/authService';
import { AuthenticatedRequest } from '../types';

export const register = catchAsync(async (req: Request, res: Response) => {
  const { email, password, name } = req.body;
  const result = await authService.register(email, password, name);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: result,
  });
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: result,
  });
});

export const googleAuth = catchAsync(async (req: Request, res: Response) => {
  const { idToken } = req.body;
  const result = await authService.googleAuth(idToken);

  res.status(200).json({
    success: true,
    message: result.isNewUser ? 'Account created with Google.' : 'Logged in with Google.',
    data: result,
  });
});

export const getProfile = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const profile = await authService.getProfile(req.user!.userId);

  res.status(200).json({
    success: true,
    data: profile,
  });
});

export const updateProfile = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { name, avatar_url } = req.body;
  const updated = await authService.updateProfile(req.user!.userId, { name, avatar_url });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: updated,
  });
});

export const changePassword = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  await authService.changePassword(req.user!.userId, currentPassword, newPassword);

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});
