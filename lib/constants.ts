export const ITEM_TTL = 900 // 15 minutes in seconds
export const QR_TTL = 300  // 5 minutes in seconds
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30 // 30 days in seconds
export const QR_REFRESH_INTERVAL = 4 * 60 * 1000 // 4 minutes in ms

export const MAX_FILE_SIZE =
  parseInt(process.env.MAX_FILE_SIZE_MB ?? '20') * 1024 * 1024

export const SESSION_COOKIE = 'qd_session'
