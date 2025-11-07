const logger = {
  info: (msg, data = null) => {
    console.log(`ℹ️ INFO: ${msg}`, data || "");
  },
  warn: (msg, data = null) => {
    console.warn(`⚠️ WARN: ${msg}`, data || "");
  },
  error: (msg, data = null) => {
    console.error(`❌ ERROR: ${msg}`, data || "");
  }
};

export default logger;
