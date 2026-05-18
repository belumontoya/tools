/**
 * Centralized debug logging for design-tools
 * Logs only appear when DEBUG_MODE is enabled
 */

const isDebugMode = () => window.DEBUG_MODE === true || import.meta.env.DEV;

export const simpleDebugLog = {
  log: (...args) => {
    if (isDebugMode()) console.log('[DEBUG]', ...args);
  },
  warn: (...args) => {
    if (isDebugMode()) console.warn('[WARN]', ...args);
  },
  error: (...args) => {
    if (isDebugMode()) console.error('[ERROR]', ...args);
  },
  info: (...args) => {
    if (isDebugMode()) console.info('[INFO]', ...args);
  },
};

export const useDebugLogger = (componentName) => {
  const prefix = `[${componentName}]`;

  return {
    log: (...args) => simpleDebugLog.log(prefix, ...args),
    warn: (...args) => simpleDebugLog.warn(prefix, ...args),
    error: (...args) => simpleDebugLog.error(prefix, ...args),
    info: (...args) => simpleDebugLog.info(prefix, ...args),
  };
};
