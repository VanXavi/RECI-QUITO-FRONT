const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const escapeForRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rootDist = escapeForRegex(path.resolve(__dirname, 'dist').replace(/\\/g, '/'));
const rootExpo = escapeForRegex(path.resolve(__dirname, '.expo').replace(/\\/g, '/'));

const existingBlockList = Array.isArray(config.resolver.blockList)
  ? config.resolver.blockList
  : config.resolver.blockList
    ? [config.resolver.blockList]
    : [];

config.resolver.blockList = [
  ...existingBlockList,
  new RegExp(`^(?:${rootDist}|dist)(?:[/\\\\].*)?$`),
  new RegExp(`^(?:${rootExpo}|\\.expo)(?:[/\\\\].*)?$`),
];

module.exports = config;
