export const logger = {
  info(message: string) {
    console.log(`[INFO] ${new Date().toISOString()} ${message}`);
  },

  success(message: string) {
    console.log(`[SUCCESS] ${message}`);
  },

  warn(message: string) {
    console.warn(`[WARNING] ${message}`);
  },

  error(message: string) {
    console.error(`[ERROR] ${message}`);
  },
};