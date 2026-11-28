const dns = require("dns");
const path = require("path");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const swaggerUi = require("swagger-ui-express");
const mongoose = require("mongoose");

dotenv.config({ path: path.join(__dirname, ".env") });
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const swaggerSpec = require("./docs/swagger");
const { connectToDB, isConnected } = require("./config/db");
const { attachUser } = require("./middleware/auth.middleware");
const { notFoundHandler, errorHandler } = require("./middleware/error.middleware");
const asyncHandler = require("./utils/asyncHandler");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const addressRoutes = require("./routes/address.routes");
const categoryRoutes = require("./routes/category.routes");
const productRoutes = require("./routes/product.routes");
const cartRoutes = require("./routes/cart.routes");
const orderRoutes = require("./routes/order.routes");
const reviewRoutes = require("./routes/review.routes");
const wishlistRoutes = require("./routes/wishlist.routes");
const miscRoutes = require("./routes/misc.routes");

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.set("trust proxy", 1);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "AETHER API Docs",
    customCss: ".swagger-ui .topbar { background-color: #080B12; }",
  })
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AETHER API is running",
    docs: "/api-docs",
    health: "/api/health",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: isConnected() ? "ok" : "connecting",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.use(
  "/api",
  attachUser,
  asyncHandler(async (req, res, next) => {
    if (!isConnected()) await connectToDB();
    next();
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api", miscRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  const port = Number(process.env.PORT) || 5000;
  try {
    await connectToDB();
    app.listen(port, () => {
      console.log(`AETHER API listening on http://localhost:${port}`);
      console.log(`Swagger docs at http://localhost:${port}/api-docs`);
    });
  } catch (error) {
    console.error("Failed to start AETHER API:", error.message);
    process.exit(1);
  }
};

const shutdown = async () => {
  await mongoose.connection.close();
  process.exit(0);
};

if (require.main === module) {
  startServer();
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = app;
