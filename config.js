import Constants from 'expo-constants';

const { manifest } = Constants;
let apiUrl;

if (__DEV__) {
  if (manifest && manifest.debuggerHost) {
    apiUrl = `http://${manifest.debuggerHost.split(':').shift()}/UPDS-Marketplace/api/index.php`;
  } else {
    apiUrl = 'http://172.25.3.154/UPDS-Marketplace/api/index.php';
    console.warn('Manifest no disponible, usando IP fallback:', apiUrl);
  }
} else {
  apiUrl = 'https://tu-dominio.com/api/index.php';
}

export const API_URL = apiUrl;