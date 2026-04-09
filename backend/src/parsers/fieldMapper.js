/**
 * Standardizes raw database rows into a normalized email payload
 * according to the provided field mapping.
 */
function fieldMapper(row, mapping) {
  const payload = {
    from: row[mapping.from],
    to: row[mapping.to],
    subject: row[mapping.subject],
    body: row[mapping.body],
    // Extract everything else as potential template data
    templateData: { ...row }
  };

  // Basic validation
  if (!payload.to) {
    console.warn(`[FieldMapper] Missing 'to' field for row:`, row);
  }

  return payload;
}

module.exports = fieldMapper;
