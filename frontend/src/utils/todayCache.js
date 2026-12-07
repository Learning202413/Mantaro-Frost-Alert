import { getFriendlyZoneName } from '@/services/weatherService';

const LAST_TODAY_CACHE_KEY = 'mantaro_today_last_prediction_cache';

export function getCachedTodayPredictions() {
  try {
    return JSON.parse(localStorage.getItem(LAST_TODAY_CACHE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveCachedTodayPrediction(zoneId, entry) {
  try {
    const existing = getCachedTodayPredictions();
    existing[zoneId] = entry;
    localStorage.setItem(LAST_TODAY_CACHE_KEY, JSON.stringify(existing));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export function mapHistoryItemToEntry(item, { isYesterday = false } = {}) {
  return {
    result: {
      id: item.id || item.Id,
      cutoffDate: item.cutoffDate || item.CutoffDate,
      targetDate: item.targetDate || item.TargetDate,
      predictedTminC: Number(
        item.predictedTmin ?? item.predictedTminC ?? item.PredictedTmin ?? 0
      ),
      alertLevel: item.alertLevel || item.AlertLevel || 'GREEN',
      createdAt: item.createdAt || item.CreatedAt
    },
    inputs: {
      airTemp18: item.airTemp18 ?? item.AirTemp18,
      relativeHumidity18: item.relativeHumidity18 ?? item.RelativeHumidity18,
      windSpeed18: item.windSpeed18 ?? item.WindSpeed18,
      minTempToday: item.minTempToday ?? item.MinTempToday,
      rrAfternoon: null
    },
    savedAt: item.createdAt || item.CreatedAt || new Date().toISOString(),
    isYesterday,
    isEarlyProjection: false
  };
}

export function findSavedDawnForecast(history, todayPeru, zoneObj) {
  if (!Array.isArray(history) || history.length === 0) return null;
  const realRecords = history.filter((item) => {
    if (item?.isDemo) return false;
    const notes = String(item?.notes || item?.Notes || '').toLowerCase();
    return !notes.includes('demostración');
  });

  // Priorizar pronóstico calculado antes de hoy (lectura de ayer a las 6:00 p. m.)
  const pastCutoffs = realRecords.filter((item) => {
    const cutoff = item.cutoffDate || item.CutoffDate || '';
    return cutoff && cutoff < todayPeru;
  });

  const friendlyLower = getFriendlyZoneName(zoneObj).toLowerCase();
  const zoneMatch = pastCutoffs.find((item) => {
    const notes = String(item?.notes || item?.Notes || '').toLowerCase();
    if (zoneObj.id === 'chupaca') {
      return notes.includes('chupaca') || notes.includes('observatorio igp');
    }
    return notes.includes(friendlyLower);
  });

  return zoneMatch || pastCutoffs[0] || null;
}
