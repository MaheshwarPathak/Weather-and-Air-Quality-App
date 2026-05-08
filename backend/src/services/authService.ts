import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { query } from '../config/database';
import { AppError } from '../utils/AppError';
import { signToken, signRefreshToken } from '../utils/jwt';
import { config } from '../config';
import { User } from '../types';
import { logger } from '../utils/logger';

const googleClient = new OAuth2Client(config.google.clientId);

class AuthService {
  async register(email: string, password: string, name: string): Promise<{ user: Partial<User>; token: string; refreshToken: string }> {
    // Check if user exists
    const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      throw new AppError('An account with this email already exists.', 409);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const result = await query(
      `INSERT INTO users (email, password_hash, name, is_verified)
       VALUES ($1, $2, $3, false)
       RETURNING id, email, name, avatar_url, is_verified, created_at`,
      [email.toLowerCase(), passwordHash, name]
    );

    const user = result.rows[0] as User;

    // Create default preferences
    await query(
      `INSERT INTO preferences (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
      [user.id]
    );

    const token = signToken(user.id, user.email);
    const refreshToken = signRefreshToken(user.id, user.email);

    logger.info(`New user registered: ${email}`);

    return {
      user: { id: user.id, email: user.email, name: user.name, avatar_url: user.avatar_url, is_verified: user.is_verified },
      token,
      refreshToken,
    };
  }

  async login(email: string, password: string): Promise<{ user: Partial<User>; token: string; refreshToken: string }> {
    const result = await query(
      'SELECT id, email, name, password_hash, avatar_url, is_verified, is_active, google_id FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      throw new AppError('Invalid email or password.', 401);
    }

    const user = result.rows[0] as User;

    if (!user.is_active) {
      throw new AppError('Your account has been deactivated. Please contact support.', 403);
    }

    if (!user.password_hash) {
      throw new AppError('This account uses Google Sign-In. Please use Google to log in.', 400);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken(user.id, user.email);
    const refreshToken = signRefreshToken(user.id, user.email);

    return {
      user: { id: user.id, email: user.email, name: user.name, avatar_url: user.avatar_url, is_verified: user.is_verified },
      token,
      refreshToken,
    };
  }

  async googleAuth(idToken: string): Promise<{ user: Partial<User>; token: string; refreshToken: string; isNewUser: boolean }> {
    let ticket;
    try {
      ticket = await googleClient.verifyIdToken({
        idToken,
        audience: config.google.clientId,
      });
    } catch {
      throw new AppError('Invalid Google token.', 401);
    }

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      throw new AppError('Failed to get user info from Google.', 400);
    }

    const { email, name, picture, sub: googleId } = payload;

    // Check if user exists
    let result = await query(
      'SELECT id, email, name, avatar_url, is_verified, is_active FROM users WHERE email = $1 OR google_id = $2',
      [email, googleId]
    );

    let isNewUser = false;

    if (result.rows.length === 0) {
      // Create new user
      result = await query(
        `INSERT INTO users (email, name, avatar_url, google_id, is_verified)
         VALUES ($1, $2, $3, $4, true)
         RETURNING id, email, name, avatar_url, is_verified`,
        [email, name || email.split('@')[0], picture || null, googleId]
      );

      await query(
        `INSERT INTO preferences (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
        [result.rows[0].id]
      );

      isNewUser = true;
      logger.info(`New Google user registered: ${email}`);
    } else {
      // Update Google ID if not set
      await query(
        'UPDATE users SET google_id = $1, avatar_url = COALESCE(avatar_url, $2) WHERE id = $3',
        [googleId, picture || null, result.rows[0].id]
      );
    }

    const user = result.rows[0] as User;

    if (!user.is_active) {
      throw new AppError('Your account has been deactivated.', 403);
    }

    const token = signToken(user.id, user.email);
    const refreshToken = signRefreshToken(user.id, user.email);

    return {
      user: { id: user.id, email: user.email, name: user.name, avatar_url: user.avatar_url, is_verified: user.is_verified },
      token,
      refreshToken,
      isNewUser,
    };
  }

  async getProfile(userId: string): Promise<Partial<User> & { preferences?: unknown }> {
    const result = await query(
      `SELECT u.id, u.email, u.name, u.avatar_url, u.is_verified, u.created_at,
              p.temperature_unit, p.wind_speed_unit, p.theme, p.default_city,
              p.notifications_enabled, p.severe_weather_alerts, p.daily_forecast_alerts
       FROM users u
       LEFT JOIN preferences p ON p.user_id = u.id
       WHERE u.id = $1 AND u.is_active = true`,
      [userId]
    );

    if (result.rows.length === 0) {
      throw new AppError('User not found.', 404);
    }

    return result.rows[0];
  }

  async updateProfile(userId: string, updates: { name?: string; avatar_url?: string }): Promise<Partial<User>> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    if (updates.name) {
      fields.push(`name = $${paramCount++}`);
      values.push(updates.name);
    }
    if (updates.avatar_url !== undefined) {
      fields.push(`avatar_url = $${paramCount++}`);
      values.push(updates.avatar_url);
    }

    if (fields.length === 0) {
      throw new AppError('No fields to update.', 400);
    }

    values.push(userId);
    const result = await query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING id, email, name, avatar_url`,
      values
    );

    return result.rows[0];
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const result = await query('SELECT password_hash FROM users WHERE id = $1', [userId]);
    const user = result.rows[0];

    if (!user?.password_hash) {
      throw new AppError('Password change not available for Google accounts.', 400);
    }

    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) {
      throw new AppError('Current password is incorrect.', 401);
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, userId]);
  }
}

export const authService = new AuthService();
