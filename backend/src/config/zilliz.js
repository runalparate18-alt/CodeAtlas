const env = require('./env');
const AppError = require('../utils/AppError');

let clientInstance = null;

/**
 * Lazily initialize and return the Zilliz Cloud (Milvus) client.
 */
function getZillizClient() {
  if (!env.zillizUri || !env.zillizToken) {
    throw new AppError(
      'ZILLIZ_URI and ZILLIZ_TOKEN must be configured in environment variables.',
      503
    );
  }

  if (!clientInstance) {
    const { MilvusClient } = require('@zilliz/milvus2-sdk-node');
    clientInstance = new MilvusClient({
      address: env.zillizUri,
      token: env.zillizToken,
    });
  }

  return clientInstance;
}

module.exports = { getZillizClient };
