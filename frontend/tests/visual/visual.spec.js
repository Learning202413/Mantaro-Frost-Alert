import { test, expect } from '@playwright/test';
import {
  setupDeterministicEnvironment,
  makeHoyPredictionFixture,
  HISTORY_RECORDS
} from './fixtures.js';

const VIEWPORTS = [
  { name: '360x640', width: 360, height: 640 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1366x768', width: 1366, height: 768 }
];

const LIGHT_RIGHT_SETTINGS = {
  v: 1,
  theme: 'light',
  hand: 'right',
  reader: { enabled: true, rate: 'normal', size: 'normal', highlight: true },
  reduceMotion: true
};

const DARK_RIGHT_SETTINGS = {
  ...LIGHT_RIGHT_SETTINGS,
  theme: 'dark'
};

const LIGHT_LEFT_SETTINGS = {
  ...LIGHT_RIGHT_SETTINGS,
  hand: 'left'
};

async function expectStableScreenshot(page, filename) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page
    .locator('text=Actualizando...')
    .waitFor({ state: 'hidden', timeout: 5000 })
    .catch(() => {});
  await page
    .locator('text=Cargando voz en español...')
    .waitFor({ state: 'hidden', timeout: 5000 })
    .catch(() => {});
  if (!filename.includes('loading')) {
    await page
      .locator('.skeleton-pulse')
      .first()
      .waitFor({ state: 'hidden', timeout: 5000 })
      .catch(() => {});
  }
  await page.evaluate(async () => {
    const finiteAnims = document
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming?.().iterations !== Infinity);
    await Promise.all(finiteAnims.map((a) => a.finished.catch(() => {})));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.waitForTimeout(200);
  await expect(page).toHaveScreenshot(filename);
}

for (const vp of VIEWPORTS) {
  test.describe(`Visual Baseline ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('Hoy - Sin riesgo (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [makeHoyPredictionFixture('GREEN')],
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('h2', { hasText: 'Sin riesgo' }).waitFor();
      await expectStableScreenshot(page, `hoy-safe-light-right-${vp.name}.png`);
    });

    test('Hoy - Precaución (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [makeHoyPredictionFixture('YELLOW')],
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('h2', { hasText: 'Precaución' }).waitFor();
      await expectStableScreenshot(page, `hoy-preventive-light-right-${vp.name}.png`);
    });

    test('Hoy - Helada probable (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [makeHoyPredictionFixture('RED')],
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('h2', { hasText: 'Helada probable' }).waitFor();
      await expectStableScreenshot(page, `hoy-severe-light-right-${vp.name}.png`);
    });

    test('Hoy - Cargando skeleton (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        holdPredictionsForever: true,
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('[aria-label="Cargando pronóstico de hoy"]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`hoy-loading-light-right-${vp.name}.png`);
    });

    test('Hoy - Error al actualizar (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [],
        historyError: true,
        weatherError: true,
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('text=No pudimos actualizar').first().waitFor();
      await expectStableScreenshot(page, `hoy-error-light-right-${vp.name}.png`);
    });

    test('Hoy - Sin conexión con caché (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        offline: true,
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.addInitScript((cachedItem) => {
        localStorage.setItem(
          'mantaro_today_last_prediction_cache',
          JSON.stringify({
            chupaca: {
              result: {
                ...cachedItem,
                predictedTminC: cachedItem.predictedTmin
              },
              inputs: {
                airTemp18: cachedItem.airTemp18,
                relativeHumidity18: cachedItem.relativeHumidity18,
                windSpeed18: cachedItem.windSpeed18,
                minTempToday: cachedItem.minTempToday,
                rrAfternoon: 0
              },
              savedAt: cachedItem.createdAt,
              isYesterday: true,
              isEarlyProjection: false
            }
          })
        );
      }, makeHoyPredictionFixture('GREEN'));
      await page.goto('/predict');
      await page.locator('text=Sin conexión').first().waitFor();
      await page.locator('h2', { hasText: 'Sin riesgo' }).waitFor();
      await expectStableScreenshot(page, `hoy-offline-light-right-${vp.name}.png`);
    });

    test('Hoy - Modo demostración (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: HISTORY_RECORDS,
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/explorer');
      await page.locator('button', { hasText: 'Noche de helada fuerte' }).click();
      await page.locator('[role="status"]').filter({ hasText: 'Modo demostración' }).waitFor();
      await page.locator('h2', { hasText: 'Helada probable' }).waitFor();
      await expectStableScreenshot(page, `hoy-demo-light-right-${vp.name}.png`);
    });

    test('Hoy - Modal de detalles abierto (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [makeHoyPredictionFixture('GREEN')],
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('button', { hasText: 'Ver detalles del pronóstico' }).click();
      await page.locator('[role="dialog"]').waitFor();
      await expectStableScreenshot(page, `hoy-modal-light-right-${vp.name}.png`);
    });

    test('Hoy - Selector de zona abierto (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [makeHoyPredictionFixture('GREEN')],
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('button', { hasText: 'Cambiar zona' }).click();
      await page.locator('[role="dialog"]').waitFor();
      await expectStableScreenshot(page, `hoy-zonepicker-light-right-${vp.name}.png`);
    });

    test('Hoy - Modo lectura abierto (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [makeHoyPredictionFixture('GREEN')],
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('button', { hasText: 'Escuchar' }).click();
      await page.locator('[role="dialog"] h2', { hasText: 'Modo lectura' }).waitFor();
      await expectStableScreenshot(page, `hoy-reader-light-right-${vp.name}.png`);
    });

    test('Mapa (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: HISTORY_RECORDS,
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/');
      await page.locator('.leaflet-container').waitFor();
      await page.waitForTimeout(300);
      await expectStableScreenshot(page, `mapa-light-right-${vp.name}.png`);
    });

    test('Historial - con datos (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: HISTORY_RECORDS,
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/history');
      await page.locator('article').first().waitFor();
      await expectStableScreenshot(page, `historial-data-light-right-${vp.name}.png`);
    });

    test('Historial - vacío (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [],
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/history');
      await page.locator('text=Aún no hay alertas guardadas').waitFor();
      await expectStableScreenshot(page, `historial-empty-light-right-${vp.name}.png`);
    });

    test('Cómo funciona esta alerta (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/model');
      await page.locator('h1', { hasText: 'Cómo funciona esta alerta' }).waitFor();
      await expectStableScreenshot(page, `como-funciona-light-right-${vp.name}.png`);
    });

    test('Modo técnico (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: HISTORY_RECORDS,
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/explorer');
      await page.locator('h1', { hasText: 'Modo técnico' }).waitFor();
      await expectStableScreenshot(page, `modo-tecnico-light-right-${vp.name}.png`);
    });

    test('Ajustes (claro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        settings: LIGHT_RIGHT_SETTINGS
      });
      await page.goto('/ajustes');
      await page.locator('h1', { hasText: 'Ajustes' }).waitFor();
      await expectStableScreenshot(page, `ajustes-light-right-${vp.name}.png`);
    });

    // Matriz tema oscuro y modo zurdo para Hoy y Mapa
    test('Hoy - Sin riesgo (oscuro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [makeHoyPredictionFixture('GREEN')],
        settings: DARK_RIGHT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('h2', { hasText: 'Sin riesgo' }).waitFor();
      await expectStableScreenshot(page, `hoy-safe-dark-right-${vp.name}.png`);
    });

    test('Mapa (oscuro, diestro)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: HISTORY_RECORDS,
        settings: DARK_RIGHT_SETTINGS
      });
      await page.goto('/');
      await page.locator('.leaflet-container').waitFor();
      await page.waitForTimeout(300);
      await expectStableScreenshot(page, `mapa-dark-right-${vp.name}.png`);
    });

    test('Hoy - Sin riesgo (claro, zurdo)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: [makeHoyPredictionFixture('GREEN')],
        settings: LIGHT_LEFT_SETTINGS
      });
      await page.goto('/predict');
      await page.locator('h2', { hasText: 'Sin riesgo' }).waitFor();
      await expectStableScreenshot(page, `hoy-safe-light-left-${vp.name}.png`);
    });

    test('Mapa (claro, zurdo)', async ({ page }) => {
      await setupDeterministicEnvironment(page, {
        history: HISTORY_RECORDS,
        settings: LIGHT_LEFT_SETTINGS
      });
      await page.goto('/');
      await page.locator('.leaflet-container').waitFor();
      await page.waitForTimeout(300);
      await expectStableScreenshot(page, `mapa-light-left-${vp.name}.png`);
    });
  });
}
