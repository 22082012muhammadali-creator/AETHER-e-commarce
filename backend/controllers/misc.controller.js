const mongoose = require("mongoose");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");

const getDb = () => {
  if (!mongoose.connection.db) {
    throw ApiError.internal("Database connection is not available");
  }
  return mongoose.connection.db;
};

const subscribeNewsletter = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const collection = getDb().collection("newsletter_subscribers");

  const result = await collection.updateOne(
    { email },
    { $setOnInsert: { email, createdAt: new Date() } },
    { upsert: true }
  );

  const message = result.upsertedCount
    ? "Subscribed successfully"
    : "You are already subscribed";

  return sendResponse(res, { message, data: { email } });
});

const submitContact = asyncHandler(async (req, res) => {
  const reference = `AET-CON-${Date.now().toString().slice(-6)}`;
  const collection = getDb().collection("contact_messages");

  await collection.insertOne({
    name: req.body.name,
    email: req.body.email.trim().toLowerCase(),
    subject: req.body.subject || "",
    message: req.body.message,
    reference,
    createdAt: new Date(),
  });

  return sendResponse(res, {
    status: 201,
    message: "Message received",
    data: { reference },
  });
});

module.exports = { subscribeNewsletter, submitContact };
