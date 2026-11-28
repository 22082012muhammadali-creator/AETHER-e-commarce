const sendResponse = (res, { status = 200, data, message, meta }) => {
  const payload = { success: true };
  if (message) payload.message = message;
  if (data !== undefined) payload.data = data;
  if (meta) payload.meta = meta;
  return res.status(status).json(payload);
};

module.exports = sendResponse;
