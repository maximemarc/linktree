/**
 * Export centralisé des utilitaires
 */

export {
  DEFAULT_ICONS,
  URL_PATTERNS,
  ANIMATIONS,
  DURATIONS,
  EASINGS,
  BREAKPOINTS,
  ROUTES,
  EDITOR_SECTIONS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES
} from './constants';

export {
  detectLinkType,
  getDefaultIcon,
  generateId,
  formatRelativeTime,
  formatNumber,
  abbreviateNumber,
  isValidUrl,
  normalizeUrl,
  truncate,
  copyToClipboard,
  downloadJSON,
  readJSONFile,
  fileToBase64,
  compressImage,
  debounce,
  isMobile,
  isTouchDevice,
  generateQRCodeUrl
} from './helpers';
