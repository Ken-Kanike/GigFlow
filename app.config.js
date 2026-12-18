const list = (value = '') =>
  value
    .split(',')
    .map((key) => key.trim())
    .filter(Boolean);

/**
 * In development only, the AI keys from `.env` are passed to the app for testing. Production
 * builds never contain them: anyone can read what ships inside an app. There, each person adds
 * their own key in Settings.
 */
module.exports = ({ config }) => {
  if (process.env.NODE_ENV !== 'development') return config;
  return {
    ...config,
    extra: {
      ...config.extra,
      devAiKeys: {
        groq: list(process.env.GROQ_API_KEYS),
        gemini: list(process.env.GEMINI_API_KEYS),
      },
    },
  };
};
