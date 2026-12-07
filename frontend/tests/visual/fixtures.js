import zlib from 'node:zlib';

export const FIXED_TIME_ISO = '2026-12-07T01:09:00-05:00';

/**
 * Genera una imagen PNG plana (256x256, gris neutro) sin depender de red externa para teselas de Leaflet.
 */
function createFlatPngBuffer(width = 256, height = 256, rgba = [218, 224, 214, 255]) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i += 1) {
      crc ^= buf[i];
      for (let j = 0; j < 8; j += 1) {
        const mask = -(crc & 1);
        crc = (crc >>> 1) ^ (0xedb88320 & mask);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const typeBuf = Buffer.from(type, 'ascii');
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowStride = 1 + width * 4;
  const raw = Buffer.alloc(rowStride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * rowStride;
    raw[rowStart] = 0;
    for (let x = 0; x < width; x += 1) {
      const idx = rowStart + 1 + x * 4;
      raw[idx] = rgba[0];
      raw[idx + 1] = rgba[1];
      raw[idx + 2] = rgba[2];
      raw[idx + 3] = rgba[3];
    }
  }

  const compressed = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

export const FLAT_TILE_PNG = createFlatPngBuffer();

export function buildOpenMeteoFixture(urlStr) {
  const url = new URL(urlStr);
  const lat = Number(url.searchParams.get('latitude') || -12.0433);

  // Variación determinista por zona (Chupaca, Huancayo, Concepción, Jauja)
  let baseTemp18 = 11.8;
  let baseHum18 = 64;
  let baseWind18 = 1.4;
  if (Math.abs(lat + 12.0651) < 0.01) {
    baseTemp18 = 10.6;
    baseHum18 = 58;
    baseWind18 = 1.1;
  } else if (Math.abs(lat + 11.9186) < 0.01) {
    baseTemp18 = 9.2;
    baseHum18 = 49;
    baseWind18 = 0.7;
  } else if (Math.abs(lat + 11.7758) < 0.01) {
    baseTemp18 = 7.9;
    baseHum18 = 43;
    baseWind18 = 0.4;
  }

  const times = [];
  const temp = [];
  const hum = [];
  const press = [];
  const wind = [];
  const dir = [];
  const precip = [];

  for (const day of ['2026-12-06', '2026-12-07']) {
    for (let h = 0; h < 24; h += 1) {
      const hh = String(h).padStart(2, '0');
      times.push(`${day}T${hh}:00`);
      const tVal = h === 18 ? baseTemp18 : h >= 0 && h <= 7 ? 3.5 : 14.2;
      temp.push(tVal);
      hum.push(h === 18 ? baseHum18 : 70);
      press.push(688.5);
      wind.push(h === 18 ? baseWind18 : 1.6);
      dir.push(140);
      precip.push(h >= 12 && h <= 17 ? 0.0 : 0.0);
    }
  }

  return {
    latitude: lat,
    longitude: Number(url.searchParams.get('longitude') || -75.3211),
    hourly: {
      time: times,
      temperature_2m: temp,
      relative_humidity_2m: hum,
      surface_pressure: press,
      wind_speed_10m: wind,
      wind_direction_10m: dir,
      precipitation: precip
    }
  };
}

export const HISTORY_RECORDS = [
  {
    id: 101,
    cutoffDate: '2026-12-06',
    targetDate: '2026-12-07',
    airTemp18: 12.2,
    relativeHumidity18: 66,
    pressure18: 688.4,
    windSpeed18: 1.5,
    windDirection18: 135,
    minTempToday: 4.1,
    baseRidgeC: 4.5,
    residualRfC: 0.1,
    predictedTmin: 4.6,
    alertLevel: 'GREEN',
    notes: 'Hoy · Chupaca',
    createdAt: '2026-12-06T18:05:00-05:00'
  },
  {
    id: 100,
    cutoffDate: '2026-12-05',
    targetDate: '2026-12-06',
    airTemp18: 9.4,
    relativeHumidity18: 51,
    pressure18: 689.1,
    windSpeed18: 0.8,
    windDirection18: 120,
    minTempToday: 2.3,
    baseRidgeC: 1.8,
    residualRfC: -0.3,
    predictedTmin: 1.5,
    alertLevel: 'YELLOW',
    notes: 'Hoy · Concepción',
    createdAt: '2026-12-05T18:04:00-05:00'
  },
  {
    id: 99,
    cutoffDate: '2026-12-04',
    targetDate: '2026-12-05',
    airTemp18: 7.8,
    relativeHumidity18: 41,
    pressure18: 690.2,
    windSpeed18: 0.4,
    windDirection18: 110,
    minTempToday: 0.8,
    baseRidgeC: -0.6,
    residualRfC: -0.6,
    predictedTmin: -1.2,
    alertLevel: 'RED',
    notes: 'Hoy · Jauja',
    createdAt: '2026-12-04T18:03:00-05:00'
  }
];

export function makeHoyPredictionFixture(level) {
  if (level === 'RED') {
    return {
      ...HISTORY_RECORDS[2],
      id: 203,
      cutoffDate: '2026-12-06',
      targetDate: '2026-12-07',
      notes: 'Hoy · Chupaca',
      createdAt: '2026-12-06T18:05:00-05:00'
    };
  }
  if (level === 'YELLOW') {
    return {
      ...HISTORY_RECORDS[1],
      id: 202,
      cutoffDate: '2026-12-06',
      targetDate: '2026-12-07',
      notes: 'Hoy · Chupaca',
      createdAt: '2026-12-06T18:05:00-05:00'
    };
  }
  return HISTORY_RECORDS[0];
}

export const HEALTH_FIXTURE = {
  status: 'Healthy',
  database: { connected: true, provider: 'Npgsql.EntityFrameworkCore.PostgreSQL' }
};

export const MODEL_INFO_FIXTURE = {
  serviceVersion: '2.0.0',
  architecture: 'Clean Architecture .NET 8',
  maeC: 0.9
};

export async function setupDeterministicEnvironment(
  page,
  {
    history = HISTORY_RECORDS,
    historyError = false,
    weatherError = false,
    holdPredictionsForever = false,
    settings = null,
    offline = false
  } = {}
) {
  await page.addInitScript(
    ({ initialSettings, isOffline }) => {
      try {
        sessionStorage.setItem('qasa_logo_animated', '1');
        sessionStorage.setItem('qasa_temp_counted_zone', 'chupaca');
      } catch {
        // Ignorar
      }
      if (initialSettings) {
        try {
          localStorage.setItem('qasa-willay:settings', JSON.stringify(initialSettings));
        } catch {
          // Ignorar
        }
      }
      if (isOffline) {
        Object.defineProperty(navigator, 'onLine', {
          configurable: true,
          get: () => false
        });
      }
    },
    { initialSettings: settings, isOffline: offline }
  );

  await page.clock.setFixedTime(new Date(FIXED_TIME_ISO));

  await page.route('**/*tile.openstreetmap.org/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'image/png',
      body: FLAT_TILE_PNG
    })
  );

  await page.route('**/*server.arcgisonline.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'image/png',
      body: FLAT_TILE_PNG
    })
  );

  await page.route('**/*api.open-meteo.com/**', (route) => {
    if (weatherError || offline) {
      return route.abort('failed');
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(buildOpenMeteoFixture(route.request().url()))
    });
  });

  await page.route('**/api/predictions**', async (route) => {
    const req = route.request();
    if (holdPredictionsForever) {
      await new Promise(() => {});
      return;
    }
    if (historyError || offline) {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Servicio temporalmente no disponible' })
      });
      return;
    }
    if (req.method() === 'POST') {
      const payload = JSON.parse(req.postData() || '{}');
      const predicted = Number(payload.airTemp18) <= 9 ? 0.4 : 4.2;
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 999,
          cutoffDate: '2026-12-06',
          targetDate: '2026-12-07',
          predictedTminC: predicted,
          baseRidgeC: predicted + 0.2,
          residualRfC: -0.2,
          alertLevel: predicted <= 1 ? 'RED' : predicted <= 2 ? 'YELLOW' : 'GREEN',
          createdAt: '2026-12-06T18:05:00-05:00'
        })
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(history)
    });
  });

  await page.route('**/api/v1/predict', (route) => {
    const payload = JSON.parse(route.request().postData() || '{}');
    const t = Number(payload.TT_18 ?? 10);
    const predicted = t <= 9.5 ? -1.5 : t <= 11 ? 1.2 : 4.6;
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        cutoff_date: '2026-12-06',
        target_date: '2026-12-07',
        predicted_tmin_c: predicted,
        base_ridge_c: predicted + 0.3,
        residual_rf_c: -0.3,
        alert_level: predicted <= 1 ? 'RED' : predicted <= 2 ? 'YELLOW' : 'GREEN',
        thresholds_c: { severe: 1.0, preventive: 2.0 }
      })
    });
  });

  await page.route('**/api/health', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(HEALTH_FIXTURE)
    })
  );

  await page.route('**/api/model/info', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MODEL_INFO_FIXTURE)
    })
  );
}
