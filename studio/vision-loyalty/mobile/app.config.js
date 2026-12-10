// Configuration dynamique : EXPO_WEB_BASE_URL=/app permet d'héberger la démo web sous un sous-chemin du site.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, ...(process.env.EXPO_WEB_BASE_URL ? { baseUrl: process.env.EXPO_WEB_BASE_URL } : {}) },
});
