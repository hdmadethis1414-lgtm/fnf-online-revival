const PROTOCOL_VERSION = 26;

function isValidProtocol(version) {
  return Number(version) === PROTOCOL_VERSION;
}

module.exports = {
  PROTOCOL_VERSION,
  isValidProtocol
};
