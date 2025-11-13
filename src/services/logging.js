const prefix = '[GeoFence]';
const log = (level, tag, ...args) => {
  const fn = level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log';
  // eslint-disable-next-line no-console
  console[fn](`${prefix} [${tag}]`, ...args);
};

export const Logger = {
  debug: (tag, ...a) => log('debug', tag, ...a),
  info:  (tag, ...a) => log('info', tag, ...a),
  warn:  (tag, ...a) => log('warn', tag, ...a),
  error: (tag, ...a) => log('error', tag, ...a),
};
