import request from 'supertest';
import app from '../app';

describe('Weather Routes', () => {
  describe('GET /api/v1/weather/search', () => {
    it('should require query parameter', async () => {
      const res = await request(app).get('/api/v1/weather/search');
      expect(res.status).toBe(400);
    });

    it('should reject short query', async () => {
      const res = await request(app).get('/api/v1/weather/search?q=a');
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/weather/current', () => {
    it('should require lat and lon', async () => {
      const res = await request(app).get('/api/v1/weather/current');
      expect(res.status).toBe(400);
    });

    it('should reject invalid coordinates', async () => {
      const res = await request(app).get('/api/v1/weather/current?lat=999&lon=999');
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/weather/complete', () => {
    it('should require lat and lon', async () => {
      const res = await request(app).get('/api/v1/weather/complete');
      expect(res.status).toBe(400);
    });
  });
});
