import { request, predictViaVpsOnly } from './api';
import { weatherService } from './weatherService';

const LOCAL_STORAGE_KEY = 'mantaro_predictions_cache';

export const frostPredictionService = {
  /**
   * Execute a demonstration prediction without persisting to DB or local history.
   */
  async predictDemo(data) {
    try {
      return await predictViaVpsOnly(data);
    } catch {
      const a = 17.27;
      const b = 237.7;
      const temp = Number(data.airTemp18);
      const rh = Math.max(Number(data.relativeHumidity18), 1);
      const alpha = (a * temp) / (b + temp) + Math.log(rh / 100);
      const td = (b * alpha) / (a - alpha);
      const baseRidge = 0.52 * temp + 0.35 * td - 3.8;
      const residual = (data.windSpeed18 ?? 1.5) < 1.0 ? -0.8 : 0.2;
      const predicted = Math.round((baseRidge + residual) * 100) / 100;
      const alertLevel = predicted <= 1.0 ? 'RED' : predicted <= 2.0 ? 'YELLOW' : 'GREEN';
      return {
        id: null,
        isDemo: true,
        cutoffDate: data.date,
        targetDate: data.date,
        predictedTminC: predicted,
        baseRidgeC: Math.round(baseRidge * 100) / 100,
        residualRfC: Math.round(residual * 100) / 100,
        alertLevel,
        createdAt: new Date().toISOString()
      };
    }
  },

  /**
   * Execute an evening prediction request.
   */
  async predictEvening(data) {
    const result = await request('/api/predictions', {
      method: 'POST',
      body: JSON.stringify(data)
    });

    // Save to local cache as secondary persistence
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
      const updated = [result, ...existing.filter((item) => item.id !== result.id)];
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated.slice(0, 50)));
    } catch {
      // Ignore localStorage issues
    }

    return result;
  },

  /**
   * Retrieve list of previous predictions from Backend (or localStorage fallback).
   */
  async getPredictionHistory() {
    try {
      const records = await request('/api/predictions', { method: 'GET' });
      if (Array.isArray(records)) {
        return records;
      }
    } catch (err) {
      console.warn('[frostPredictionService] Backend history unavailable, reading cache:', err);
    }

    // Fallback to cached items
    try {
      const cached = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
      return cached;
    } catch {
      return [];
    }
  },

  /**
   * Retrieve a specific prediction record.
   */
  async getPredictionById(id) {
    return await request(`/api/predictions/${id}`, { method: 'GET' });
  },

  /**
   * Delete a prediction record.
   */
  async deletePrediction(id) {
    try {
      await request(`/api/predictions/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.warn('[frostPredictionService] Backend delete failed:', err);
    }

    try {
      const cached = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
      const filtered = cached.filter((item) => item.id !== id);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
    } catch {
      // Ignore
    }
    return true;
  },

  /**
   * Retrieve ML Model transparency metadata.
   */
  async getModelInfo() {
    return await request('/api/model/info', { method: 'GET' });
  },

  /**
   * Retrieve backend & VPS health status.
   */
  async getHealth() {
    return await request('/api/health', { method: 'GET' });
  },

  /**
   * Retrieve live weather for a corridor zone via backend or Open-Meteo fallback.
   */
  async getLiveWeather(zoneId = 'chupaca') {
    try {
      const data = await request(`/api/weather/live?zone=${zoneId}`, { method: 'GET' });
      if (data && data.zoneId) return data;
    } catch {
      // Fallback handled by direct Open-Meteo service
    }
    return await weatherService.getLiveWeatherForZone(zoneId);
  }
};
