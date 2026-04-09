const fieldMapper = require('./fieldMapper');

/**
 * Loads the appropriate parser based on the connector configuration.
 * Currently supports 'fieldmap'. 
 * Future support for 'custom' can be added by dynamically requiring a file.
 */
function parserLoader(connectorConfig) {
  const { parserMode, mapping } = connectorConfig;

  if (parserMode === 'fieldmap') {
    return (row) => fieldMapper(row, mapping);
  }

  // Placeholder for custom parser loading
  if (parserMode === 'custom') {
    // In a real scenario, we might require a file from a specific directory
    // const customParser = require(`./custom/${connectorConfig.id}.js`);
    // return customParser;
    console.warn(`[ParserLoader] Custom parser mode not yet implemented. Falling back to default.`);
  }

  return (row) => row; // No-op fallback
}

module.exports = parserLoader;
