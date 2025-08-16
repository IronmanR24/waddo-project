const { getDefaultConfig } = require('@expo/metro-config');
process.env.EXPO_ROUTER_APP_ROOT = 'app'; 

const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push('cjs'); // For legacy packages like date-fns, etc.

module.exports = config;