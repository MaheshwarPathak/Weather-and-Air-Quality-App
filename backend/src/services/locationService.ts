import { query } from '../config/database';
import { AppError } from '../utils/AppError';
import { SavedLocation, SearchHistory } from '../types';

class LocationService {
  async getSavedLocations(userId: string): Promise<SavedLocation[]> {
    const result = await query(
      'SELECT * FROM saved_locations WHERE user_id = $1 ORDER BY sort_order ASC, created_at DESC',
      [userId]
    );
    return result.rows as SavedLocation[];
  }

  async saveLocation(
    userId: string,
    data: { city_name: string; country: string; state?: string; lat: number; lon: number; display_name: string }
  ): Promise<SavedLocation> {
    // Check for duplicate
    const existing = await query(
      'SELECT id FROM saved_locations WHERE user_id = $1 AND ABS(lat - $2) < 0.01 AND ABS(lon - $3) < 0.01',
      [userId, data.lat, data.lon]
    );

    if (existing.rows.length > 0) {
      throw new AppError('This location is already saved.', 409);
    }

    // Check limit (max 20 saved locations)
    const count = await query('SELECT COUNT(*) FROM saved_locations WHERE user_id = $1', [userId]);
    if (parseInt(count.rows[0].count) >= 20) {
      throw new AppError('Maximum of 20 saved locations reached.', 400);
    }

    const result = await query(
      `INSERT INTO saved_locations (user_id, city_name, country, state, lat, lon, display_name)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [userId, data.city_name, data.country, data.state || null, data.lat, data.lon, data.display_name]
    );

    return result.rows[0] as SavedLocation;
  }

  async deleteLocation(userId: string, locationId: string): Promise<void> {
    const result = await query(
      'DELETE FROM saved_locations WHERE id = $1 AND user_id = $2 RETURNING id',
      [locationId, userId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Location not found.', 404);
    }
  }

  async setDefaultLocation(userId: string, locationId: string): Promise<void> {
    // Remove current default
    await query('UPDATE saved_locations SET is_default = false WHERE user_id = $1', [userId]);
    // Set new default
    const result = await query(
      'UPDATE saved_locations SET is_default = true WHERE id = $1 AND user_id = $2 RETURNING id',
      [locationId, userId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Location not found.', 404);
    }
  }

  async reorderLocations(userId: string, locationIds: string[]): Promise<void> {
    for (let i = 0; i < locationIds.length; i++) {
      await query(
        'UPDATE saved_locations SET sort_order = $1 WHERE id = $2 AND user_id = $3',
        [i, locationIds[i], userId]
      );
    }
  }

  async addSearchHistory(
    userId: string | null,
    sessionId: string | null,
    data: { query: string; city_name?: string; country?: string; state?: string; lat?: number; lon?: number }
  ): Promise<void> {
    await query(
      `INSERT INTO search_history (user_id, session_id, query, city_name, country, state, lat, lon)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [userId, sessionId, data.query, data.city_name || null, data.country || null, data.state || null, data.lat || null, data.lon || null]
    );

    // Keep only last 50 searches per user
    if (userId) {
      await query(
        `DELETE FROM search_history
         WHERE user_id = $1 AND id NOT IN (
           SELECT id FROM search_history WHERE user_id = $1 ORDER BY searched_at DESC LIMIT 50
         )`,
        [userId]
      );
    }
  }

  async getSearchHistory(userId: string, limit = 10): Promise<SearchHistory[]> {
    const result = await query(
      `SELECT DISTINCT ON (query) * FROM search_history
       WHERE user_id = $1
       ORDER BY query, searched_at DESC
       LIMIT $2`,
      [userId, limit]
    );
    return result.rows as SearchHistory[];
  }

  async clearSearchHistory(userId: string): Promise<void> {
    await query('DELETE FROM search_history WHERE user_id = $1', [userId]);
  }
}

export const locationService = new LocationService();
