import { query } from '../config/database';
import { AppError } from '../utils/AppError';
import { Preferences } from '../types';

class PreferencesService {
  async getPreferences(userId: string): Promise<Preferences> {
    const result = await query('SELECT * FROM preferences WHERE user_id = $1', [userId]);

    if (result.rows.length === 0) {
      // Create default preferences if not exists
      const created = await query(
        'INSERT INTO preferences (user_id) VALUES ($1) RETURNING *',
        [userId]
      );
      return created.rows[0] as Preferences;
    }

    return result.rows[0] as Preferences;
  }

  async updatePreferences(userId: string, updates: Partial<Preferences>): Promise<Preferences> {
    const allowedFields = [
      'temperature_unit', 'wind_speed_unit', 'theme',
      'default_city', 'default_lat', 'default_lon',
      'notifications_enabled', 'severe_weather_alerts', 'daily_forecast_alerts',
    ];

    const fields: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        fields.push(`${key} = $${paramCount++}`);
        values.push(value);
      }
    }

    if (fields.length === 0) {
      throw new AppError('No valid fields to update.', 400);
    }

    values.push(userId);
    const result = await query(
      `UPDATE preferences SET ${fields.join(', ')} WHERE user_id = $${paramCount} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      throw new AppError('Preferences not found.', 404);
    }

    return result.rows[0] as Preferences;
  }
}

export const preferencesService = new PreferencesService();
