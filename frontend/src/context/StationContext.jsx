import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  weatherService,
  MANTARO_CORRIDOR_ZONES
} from '../services/weatherService';
import { frostPredictionService } from '../services/frostPredictionService';
import { TEXTOS } from '../i18n/textos.es';

const WEATHER_CACHE_KEY = 'mantaro_station_weather_cache';

const StationContext = createContext(null);

export function StationProvider({ children }) {
  const [selectedZoneId, setSelectedZoneId] = useState('chupaca');
  const [stationWeather, setStationWeather] = useState(() => {
    try {
      const raw = localStorage.getItem(WEATHER_CACHE_KEY);
      return raw ? JSON.parse(raw).weather || {} : {};
    } catch {
      return {};
    }
  });
  const [lastUpdatedAt, setLastUpdatedAt] = useState(() => {
    try {
      const raw = localStorage.getItem(WEATHER_CACHE_KEY);
      return raw ? JSON.parse(raw).updatedAt || null : null;
    } catch {
      return null;
    }
  });
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Estado de Modo Demostración (casos de ejemplo, nunca se guardan en el historial)
  const [demoState, setDemoState] = useState({
    active: false,
    preset: null,
    result: null,
    loading: false
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const refreshCorridorWeather = useCallback(async () => {
    setWeatherLoading(true);
    setWeatherError(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setWeatherError(TEXTOS.encabezado.sinConexion);
      setWeatherLoading(false);
      return;
    }

    try {
      const results = await Promise.all(
        MANTARO_CORRIDOR_ZONES.map(async (zone) => {
          try {
            const data = await weatherService.getLiveWeatherForZone(zone.id);
            return { id: zone.id, data };
          } catch {
            return { id: zone.id, data: null };
          }
        })
      );

      const weatherMap = {};
      results.forEach((item) => {
        if (item.data) {
          weatherMap[item.id] = item.data;
        }
      });

      if (Object.keys(weatherMap).length === 0) {
        setWeatherError(TEXTOS.encabezado.errorActualizar);
      } else {
        const now = Date.now();
        setStationWeather((prev) => {
          const merged = { ...prev, ...weatherMap };
          try {
            localStorage.setItem(
              WEATHER_CACHE_KEY,
              JSON.stringify({ weather: merged, updatedAt: now })
            );
          } catch {
            // Ignorar si localStorage no está disponible
          }
          return merged;
        });
        setLastUpdatedAt(now);
      }
    } catch {
      setWeatherError(TEXTOS.encabezado.errorActualizar);
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    const timerId = setTimeout(() => {
      refreshCorridorWeather();
    }, 0);
    return () => clearTimeout(timerId);
  }, [refreshCorridorWeather]);

  const activateDemo = useCallback(async (preset) => {
    setDemoState({
      active: true,
      preset,
      result: null,
      loading: true
    });
    const res = await frostPredictionService.predictDemo(preset.data);
    setDemoState({
      active: true,
      preset,
      result: res,
      loading: false
    });
    return res;
  }, []);

  const exitDemo = useCallback(() => {
    setDemoState({
      active: false,
      preset: null,
      result: null,
      loading: false
    });
  }, []);

  const selectedZone = useMemo(() => {
    return (
      MANTARO_CORRIDOR_ZONES.find((z) => z.id === selectedZoneId) ||
      MANTARO_CORRIDOR_ZONES[0]
    );
  }, [selectedZoneId]);

  const selectedWeather = stationWeather[selectedZone.id] || null;

  const value = useMemo(
    () => ({
      selectedZoneId,
      setSelectedZoneId,
      selectedZone,
      stationWeather,
      selectedWeather,
      weatherLoading,
      weatherError,
      lastUpdatedAt,
      isOnline,
      refreshCorridorWeather,
      demoState,
      activateDemo,
      exitDemo
    }),
    [
      selectedZoneId,
      selectedZone,
      stationWeather,
      selectedWeather,
      weatherLoading,
      weatherError,
      lastUpdatedAt,
      isOnline,
      refreshCorridorWeather,
      demoState,
      activateDemo,
      exitDemo
    ]
  );

  return (
    <StationContext.Provider value={value}>
      {children}
    </StationContext.Provider>
  );
}

export function useStation() {
  const ctx = useContext(StationContext);
  if (!ctx) {
    throw new Error('useStation debe usarse dentro de StationProvider');
  }
  return ctx;
}
