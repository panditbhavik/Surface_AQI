import ee from '@google/earthengine';

// Add your Google Cloud OAuth 2.0 Client ID here
const CLIENT_ID = 'YOUR_OAUTH_CLIENT_ID_HERE'; 

export const initEarthEngine = async () => {
  return new Promise((resolve, reject) => {
    if (CLIENT_ID === 'YOUR_OAUTH_CLIENT_ID_HERE') {
      return reject(new Error('Missing Earth Engine Client ID'));
    }

    // Authenticate via OAuth popup
    ee.data.authenticateViaOauth(
      CLIENT_ID,
      () => {
        // Initialize Earth Engine
        ee.initialize(
          null,
          null,
          () => resolve(true),
          (err) => reject(new Error('Earth Engine initialization failed: ' + err))
        );
      },
      (err) => reject(new Error('Authentication failed: ' + err)),
      null,
      () => {
        // Handle auth via popup
        ee.data.authenticateViaPopup(
            () => {
              ee.initialize(null, null, () => resolve(true), reject);
            },
            reject
        );
      }
    );
  });
};

export const getHCHOMapId = () => {
  return new Promise((resolve, reject) => {
    try {
      const collection = ee.ImageCollection('COPERNICUS/S5P/NRTI/L3_HCHO')
        .select('tropospheric_HCHO_column_number_density')
        .filterDate('2023-10-01', '2023-11-30')
        .mean(); // Composite for post-harvest season

      const visParams = {
        min: 0.0,
        max: 0.0003,
        palette: ['black', 'blue', 'purple', 'cyan', 'green', 'yellow', 'red', 'pink']
      };

      collection.getMap(visParams, ({ mapid, urlFormat }) => {
        resolve(urlFormat);
      });
    } catch (error) {
      reject(error);
    }
  });
};

export const getAQIMapId = () => {
  return new Promise((resolve, reject) => {
    try {
      // Using MODIS AOD as a proxy for AQI
      const collection = ee.ImageCollection('MODIS/061/MCD19A2_GRANULES')
        .select('Optical_Depth_047')
        .filterDate('2023-10-01', '2023-10-31')
        .mean();

      const visParams = {
        min: 0,
        max: 500, // scaled AOD
        palette: ['#22c55e', '#eab308', '#f97316', '#ef4444', '#b91c1c', '#7f1d1d']
      };

      collection.getMap(visParams, ({ mapid, urlFormat }) => {
        resolve(urlFormat);
      });
    } catch (error) {
      reject(error);
    }
  });
};
