/**
 * Maps ISO 639-1 language codes to human-readable names.
 */
const LANGUAGE_MAP = {
  en: 'English',
  ta: 'Tamil',
  hi: 'Hindi',
  te: 'Telugu',
  kn: 'Kannada',
  ml: 'Malayalam',
  fr: 'French',
  ja: 'Japanese',
  ko: 'Korean',
  es: 'Spanish',
  it: 'Italian',
  de: 'German',
  zh: 'Chinese',
};

export const getLanguageName = (code) => {
  if (!code) return 'Unknown';
  return LANGUAGE_MAP[code.toLowerCase()] || code.toUpperCase();
};
