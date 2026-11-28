const swaggerJsdoc = require("swagger-jsdoc");

const tags = [
  { name: "Auth", description: "Registration, sign in, sign out and session" },
  { name: "Users", description: "Profiles and admin user management" },
  { name: "Addresses", description: "Saved shipping addresses" },
  { name: "Categories", description: "Product categories" },
  { name: "Products", description: "Catalog, search, filters and related products" },
  { name: "Cart", description: "Authenticated user shopping cart" },
  { name: "Orders", description: "Checkout, order history and admin fulfillment" },
  { name: "Reviews", description: "Product reviews and ratings" },
  { name: "Wishlist", description: "Saved products" },
  { name: "Support", description: "Newsletter and contact messages" },
];

const schemas = {
  ApiError: {
    type: "object",
    properties: {
      success: { type: "boolean", example: false },
      message: { type: "string", example: "Validation failed" },
      details: {
        type: "array",
        items: {
          type: "object",
          properties: {
            field: { type: "string", example: "email" },
            message: { type: "string", example: "\"email\" must be a valid email" },
          },
        },
      },
    },
  },
  Pagination: {
    type: "object",
    properties: {
      page: { type: "integer", example: 1 },
      limit: { type: "integer", example: 12 },
      total: { type: "integer", example: 32 },
      pages: { type: "integer", example: 3 },
    },
  },
  User: {
    type: "object",
    properties: {
      id: { type: "string" },
      fullName: { type: "string", example: "Amirbek Karimov" },
      firstName: { type: "string", example: "Amirbek" },
      lastName: { type: "string", example: "Karimov" },
      email: { type: "string", example: "customer@example.com" },
      phone: { type: "string", example: "+998 90 123 45 67" },
      avatar: { type: "string", example: "" },
      role: { type: "string", enum: ["user", "admin"], example: "user" },
      isActive: { type: "boolean", example: true },
      tier: { type: "string", example: "AETHER Member" },
      memberSince: { type: "integer", example: 2026 },
      preferences: {
        type: "object",
        properties: {
          newsletter: { type: "boolean", example: true },
          orderAlerts: { type: "boolean", example: true },
          currency: { type: "string", example: "USD" },
        },
      },
      createdAt: { type: "string", format: "date-time" },
    },
  },
  SignupInput: {
    type: "object",
    required: ["firstName", "lastName", "email", "password"],
    properties: {
      firstName: { type: "string", example: "Amirbek" },
      lastName: { type: "string", example: "Karimov" },
      email: { type: "string", format: "email", example: "customer@example.com" },
      password: { type: "string", format: "password", example: "strong-password" },
      phone: { type: "string", example: "+998 90 123 45 67" },
    },
  },
  SigninInput: {
    type: "object",
    required: ["email", "password"],
    properties: {
      email: { type: "string", format: "email", example: "customer@example.com" },
      password: { type: "string", format: "password", example: "strong-password" },
    },
  },
  Category: {
    type: "object",
    properties: {
      id: { type: "string" },
      name: { type: "string", example: "Audio" },
      slug: { type: "string", example: "audio" },
      description: { type: "string", example: "Reference listening equipment" },
      image: { type: "string" },
      isActive: { type: "boolean", example: true },
      count: { type: "integer", example: 7 },
      createdAt: { type: "string", format: "date-time" },
    },
  },
  Product: {
    type: "object",
    properties: {
      id: { type: "string", example: "66f0c1a2b3d4e5f6a7b8c9d0" },
      sku: { type: "string", example: "AET-01" },
      slug: { type: "string", example: "aether-studio-one-anc" },
      name: { type: "string", example: "Aether Studio One ANC" },
      description: { type: "string" },
      price: { type: "number", example: 449 },
      previousPrice: { type: "number", nullable: true, example: 529 },
      image: { type: "string", format: "uri" },
      images: { type: "array", items: { type: "string", format: "uri" } },
      gallery: { type: "array", items: { type: "string", format: "uri" } },
      category: { type: "string", example: "Audio" },
      categoryId: { type: "string" },
      brand: { type: "string", example: "SONIC ATELIER" },
      stock: { type: "integer", example: 14 },
      rating: { type: "number", example: 4.9 },
      reviewsCount: { type: "integer", example: 128 },
      isFeatured: { type: "boolean", example: true },
      isTrending: { type: "boolean", example: true },
      isNew: { type: "boolean", example: true },
      isActive: { type: "boolean", example: true },
      specs: { type: "object", additionalProperties: { type: "string" } },
      createdAt: { type: "string", format: "date-time" },
    },
  },
  ProductInput: {
    type: "object",
    required: ["name", "price", "category", "images"],
    properties: {
      name: { type: "string", example: "Aether Studio One ANC" },
      sku: { type: "string", example: "AET-01" },
      description: { type: "string" },
      price: { type: "number", example: 449 },
      oldPrice: { type: "number", nullable: true, example: 529 },
      category: { type: "string", description: "Category id, slug or name" },
      brand: { type: "string", example: "SONIC ATELIER" },
      images: { type: "array", items: { type: "string", format: "uri" }, minItems: 1 },
      stock: { type: "integer", minimum: 0, example: 14 },
      isFeatured: { type: "boolean" },
      isTrending: { type: "boolean" },
      isNew: { type: "boolean" },
      isActive: { type: "boolean" },
      specs: { type: "object", additionalProperties: { type: "string" } },
    },
  },
  Address: {
    type: "object",
    required: ["fullName", "phone", "city", "street"],
    properties: {
      id: { type: "string" },
      label: { type: "string", example: "Home" },
      fullName: { type: "string", example: "Amirbek Karimov" },
      phone: { type: "string", example: "+998 90 123 45 67" },
      country: { type: "string", example: "Uzbekistan" },
      city: { type: "string", example: "Tashkent" },
      street: { type: "string", example: "Amir Temur Avenue 108" },
      apartment: { type: "string", example: "" },
      postalCode: { type: "string", example: "100000" },
      isDefault: { type: "boolean", example: true },
      createdAt: { type: "string", format: "date-time" },
    },
  },
  Cart: {
    type: "object",
    properties: {
      items: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            productId: { type: "string" },
            name: { type: "string" },
            image: { type: "string" },
            category: { type: "string" },
            price: { type: "number" },
            previousPrice: { type: "number", nullable: true },
            stock: { type: "integer" },
            quantity: { type: "integer" },
            lineTotal: { type: "number" },
          },
        },
      },
      subtotal: { type: "number", example: 898 },
      shipping: { type: "number", example: 0 },
      total: { type: "number", example: 898 },
      totalItems: { type: "integer", example: 2 },
    },
  },
  Order: {
    type: "object",
    properties: {
      id: { type: "string" },
      orderNumber: { type: "string", example: "AET-20261128-A1B2C3" },
      items: { type: "array", items: { type: "object" } },
      address: { $ref: "#/components/schemas/Address" },
      subtotal: { type: "number" },
      shipping: { type: "number" },
      discount: { type: "number" },
      totalPrice: { type: "number" },
      status: {
        type: "string",
        enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"],
        example: "pending",
      },
      paymentMethod: { type: "string", enum: ["cod"], example: "cod" },
      paymentStatus: { type: "string", enum: ["pending", "paid", "refunded"], example: "pending" },
      note: { type: "string" },
      cancelReason: { type: "string" },
      createdAt: { type: "string", format: "date-time" },
    },
  },
  Review: {
    type: "object",
    properties: {
      id: { type: "string" },
      user: { type: "object" },
      product: { type: "string" },
      rating: { type: "integer", minimum: 1, maximum: 5, example: 5 },
      comment: { type: "string", example: "Studio-grade sound and exceptionally comfortable." },
      isApproved: { type: "boolean", example: true },
      createdAt: { type: "string", format: "date-time" },
    },
  },
};

const ok = (description, schema) => ({
  description,
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: schema || { type: "object" },
          meta: { $ref: "#/components/schemas/Pagination" },
        },
      },
    },
  },
});

const bad = () => ({
  description: "Error response",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/ApiError" },
    },
  },
});

const idParam = {
  in: "path",
  name: "id",
  required: true,
  schema: { type: "string" },
};

const listParams = [
  { in: "query", name: "page", schema: { type: "integer", minimum: 1 }, description: "Page number" },
  { in: "query", name: "limit", schema: { type: "integer", minimum: 1, maximum: 100 }, description: "Items per page" },
];

const listOk = (ref, listDescription) => ok(listDescription, {
  type: "array",
  items: { $ref: `#/components/schemas/${ref}` },
});

const definition = {
  openapi: "3.0.0",
  info: {
    title: "AETHER API",
    version: "1.0.0",
    description: "REST API for the AETHER premium e-commerce store. List responses include pagination in `meta` (`page`, `limit`, `total`, `pages`). Authentication uses an HTTP-only `aether_token` cookie; Bearer tokens are also accepted.",
  },
  servers: [{ url: "http://localhost:5000/api", description: "Local development" }],
  tags,
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "aether_token",
      },
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas,
  },
  paths: {
    "/auth/signup": {
      post: {
        tags: ["Auth"],
        summary: "Create an account",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/SignupInput" } } },
        },
        responses: { 201: ok("Account created"), 400: bad(), 409: bad() },
      },
    },
    "/auth/signin": {
      post: {
        tags: ["Auth"],
        summary: "Sign in and set HTTP-only auth cookie",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/SigninInput" } } },
        },
        responses: { 200: ok("Signed in"), 400: bad(), 401: bad() },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Clear auth cookie",
        responses: { 200: ok("Signed out") },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get current session user",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Current user", { $ref: "#/components/schemas/User" }), 401: bad() },
      },
    },
    "/users/profile": {
      get: {
        tags: ["Users"],
        summary: "Get my profile",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Profile", { $ref: "#/components/schemas/User" }), 401: bad() },
      },
      patch: {
        tags: ["Users"],
        summary: "Update my profile",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } },
        },
        responses: { 200: ok("Profile updated", { $ref: "#/components/schemas/User" }), 400: bad(), 409: bad() },
      },
    },
    "/users": {
      get: {
        tags: ["Users"],
        summary: "List users (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [...listParams, { in: "query", name: "search", schema: { type: "string" } }],
        responses: { 200: listOk("User", "Users"), 401: bad(), 403: bad() },
      },
    },
    "/users/{id}": {
      parameters: [idParam],
      get: {
        tags: ["Users"],
        summary: "Get user by id (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("User", { $ref: "#/components/schemas/User" }), 401: bad(), 403: bad(), 404: bad() },
      },
      patch: {
        tags: ["Users"],
        summary: "Update user (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } },
        },
        responses: { 200: ok("User updated", { $ref: "#/components/schemas/User" }), 400: bad(), 403: bad(), 404: bad() },
      },
      delete: {
        tags: ["Users"],
        summary: "Deactivate user (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("User deactivated"), 403: bad(), 404: bad() },
      },
    },
    "/addresses": {
      get: {
        tags: ["Addresses"],
        summary: "List my addresses",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: listOk("Address", "Addresses"), 401: bad() },
      },
      post: {
        tags: ["Addresses"],
        summary: "Create address",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/Address" } } },
        },
        responses: { 201: ok("Address created", { $ref: "#/components/schemas/Address" }), 400: bad(), 401: bad() },
      },
    },
    "/addresses/{id}": {
      parameters: [idParam],
      get: {
        tags: ["Addresses"],
        summary: "Get my address",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Address", { $ref: "#/components/schemas/Address" }), 401: bad(), 404: bad() },
      },
      patch: {
        tags: ["Addresses"],
        summary: "Update my address",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/Address" } } },
        },
        responses: { 200: ok("Address updated", { $ref: "#/components/schemas/Address" }), 400: bad(), 404: bad() },
      },
      delete: {
        tags: ["Addresses"],
        summary: "Delete my address",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Address deleted"), 401: bad(), 404: bad() },
      },
    },
    "/categories": {
      get: {
        tags: ["Categories"],
        summary: "List active categories with product counts",
        parameters: [...listParams, { in: "query", name: "search", schema: { type: "string" } }, { in: "query", name: "active", schema: { type: "boolean" } }],
        responses: { 200: listOk("Category", "Categories") },
      },
      post: {
        tags: ["Categories"],
        summary: "Create category (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/Category" } } },
        },
        responses: { 201: ok("Category created", { $ref: "#/components/schemas/Category" }), 400: bad(), 403: bad() },
      },
    },
    "/categories/{id}": {
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" }, description: "Category id or slug" }],
      get: {
        tags: ["Categories"],
        summary: "Get category by id or slug",
        responses: { 200: ok("Category", { $ref: "#/components/schemas/Category" }), 404: bad() },
      },
      patch: {
        tags: ["Categories"],
        summary: "Update category (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/Category" } } },
        },
        responses: { 200: ok("Category updated", { $ref: "#/components/schemas/Category" }), 400: bad(), 403: bad(), 404: bad() },
      },
      delete: {
        tags: ["Categories"],
        summary: "Delete empty category (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Category deleted"), 403: bad(), 404: bad(), 409: bad() },
      },
    },
    "/products": {
      get: {
        tags: ["Products"],
        summary: "List, search and filter products",
        parameters: [
          ...listParams,
          { in: "query", name: "search", schema: { type: "string" } },
          { in: "query", name: "q", schema: { type: "string" } },
          { in: "query", name: "category", schema: { type: "string" } },
          { in: "query", name: "brand", schema: { type: "string" } },
          { in: "query", name: "minPrice", schema: { type: "number" } },
          { in: "query", name: "maxPrice", schema: { type: "number" } },
          { in: "query", name: "sort", schema: { type: "string", enum: ["newest", "oldest", "price-low", "price-high", "rating", "popular", "featured", "name"] } },
          { in: "query", name: "featured", schema: { type: "boolean" } },
          { in: "query", name: "trending", schema: { type: "boolean" } },
          { in: "query", name: "latest", schema: { type: "boolean" } },
          { in: "query", name: "new", schema: { type: "boolean" } },
          { in: "query", name: "discounted", schema: { type: "boolean" } },
          { in: "query", name: "inStock", schema: { type: "boolean" } },
          { in: "query", name: "ids", schema: { type: "string" }, description: "Comma-separated product ids" },
        ],
        responses: { 200: listOk("Product", "Products") },
      },
      post: {
        tags: ["Products"],
        summary: "Create product (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/ProductInput" } } },
        },
        responses: { 201: ok("Product created", { $ref: "#/components/schemas/Product" }), 400: bad(), 403: bad() },
      },
    },
    "/products/{id}": {
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" }, description: "Product id, sku or slug" }],
      get: {
        tags: ["Products"],
        summary: "Get product details",
        responses: { 200: ok("Product", { $ref: "#/components/schemas/Product" }), 404: bad() },
      },
      patch: {
        tags: ["Products"],
        summary: "Update product (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/ProductInput" } } },
        },
        responses: { 200: ok("Product updated", { $ref: "#/components/schemas/Product" }), 400: bad(), 403: bad(), 404: bad() },
      },
      delete: {
        tags: ["Products"],
        summary: "Delete product (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Product deleted"), 403: bad(), 404: bad() },
      },
    },
    "/products/{id}/related": {
      parameters: [idParam, { in: "query", name: "limit", schema: { type: "integer", minimum: 1, maximum: 20 } }],
      get: {
        tags: ["Products"],
        summary: "Get related products",
        responses: { 200: listOk("Product", "Related products"), 404: bad() },
      },
    },
    "/cart": {
      get: {
        tags: ["Cart"],
        summary: "Get my cart with server-calculated totals",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Cart", { $ref: "#/components/schemas/Cart" }), 401: bad() },
      },
      post: {
        tags: ["Cart"],
        summary: "Add product to cart",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["productId"],
                properties: {
                  productId: { type: "string" },
                  quantity: { type: "integer", minimum: 1, maximum: 99, example: 1 },
                },
              },
            },
          },
        },
        responses: { 200: ok("Cart", { $ref: "#/components/schemas/Cart" }), 400: bad(), 401: bad(), 409: bad() },
      },
      delete: {
        tags: ["Cart"],
        summary: "Clear my cart",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Cart", { $ref: "#/components/schemas/Cart" }), 401: bad() },
      },
    },
    "/cart/merge": {
      post: {
        tags: ["Cart"],
        summary: "Merge guest cart after sign in",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["items"],
                properties: {
                  items: {
                    type: "array",
                    minItems: 1,
                    items: {
                      type: "object",
                      required: ["productId", "quantity"],
                      properties: {
                        productId: { type: "string" },
                        quantity: { type: "integer", minimum: 1, maximum: 99 },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: { 200: ok("Cart", { $ref: "#/components/schemas/Cart" }), 400: bad(), 401: bad() },
      },
    },
    "/cart/{id}": {
      parameters: [idParam],
      patch: {
        tags: ["Cart"],
        summary: "Update cart item quantity",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["quantity"],
                properties: { quantity: { type: "integer", minimum: 0, maximum: 99 } },
              },
            },
          },
        },
        responses: { 200: ok("Cart", { $ref: "#/components/schemas/Cart" }), 400: bad(), 404: bad() },
      },
      delete: {
        tags: ["Cart"],
        summary: "Remove cart item",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Cart", { $ref: "#/components/schemas/Cart" }), 401: bad(), 404: bad() },
      },
    },
    "/orders": {
      get: {
        tags: ["Orders"],
        summary: "List all orders (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [...listParams, { in: "query", name: "status", schema: { type: "string" } }],
        responses: { 200: listOk("Order", "Orders"), 401: bad(), 403: bad() },
      },
      post: {
        tags: ["Orders"],
        summary: "Create order from current cart (Cash on Delivery)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/Address" } } },
        },
        responses: { 201: ok("Order created", { $ref: "#/components/schemas/Order" }), 400: bad(), 401: bad(), 409: bad() },
      },
    },
    "/orders/my-orders": {
      get: {
        tags: ["Orders"],
        summary: "Get my order history",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [...listParams, { in: "query", name: "status", schema: { type: "string" } }],
        responses: { 200: listOk("Order", "My orders"), 401: bad() },
      },
    },
    "/orders/{id}": {
      parameters: [idParam],
      get: {
        tags: ["Orders"],
        summary: "Get order by id (owner or admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Order", { $ref: "#/components/schemas/Order" }), 401: bad(), 403: bad(), 404: bad() },
      },
    },
    "/orders/{id}/status": {
      parameters: [idParam],
      patch: {
        tags: ["Orders"],
        summary: "Update order status (admin)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: {
                  status: { type: "string", enum: ["confirmed", "processing", "shipped", "delivered"] },
                },
              },
            },
          },
        },
        responses: { 200: ok("Order updated", { $ref: "#/components/schemas/Order" }), 400: bad(), 403: bad(), 404: bad() },
      },
    },
    "/orders/{id}/cancel": {
      parameters: [idParam],
      post: {
        tags: ["Orders"],
        summary: "Cancel my pending order and restore stock",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { reason: { type: "string", maxLength: 300 } },
              },
            },
          },
        },
        responses: { 200: ok("Order cancelled", { $ref: "#/components/schemas/Order" }), 400: bad(), 401: bad(), 404: bad() },
      },
    },
    "/reviews/product/{id}": {
      parameters: [idParam],
      get: {
        tags: ["Reviews"],
        summary: "List approved reviews for a product",
        responses: { 200: listOk("Review", "Reviews"), 404: bad() },
      },
      post: {
        tags: ["Reviews"],
        summary: "Add a review (one per user per product)",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["rating", "comment"],
                properties: {
                  rating: { type: "integer", minimum: 1, maximum: 5 },
                  comment: { type: "string", minLength: 5, maxLength: 2000 },
                },
              },
            },
          },
        },
        responses: { 201: ok("Review created", { $ref: "#/components/schemas/Review" }), 400: bad(), 401: bad(), 409: bad() },
      },
    },
    "/reviews/{id}": {
      parameters: [idParam],
      patch: {
        tags: ["Reviews"],
        summary: "Update my review",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  rating: { type: "integer", minimum: 1, maximum: 5 },
                  comment: { type: "string", minLength: 5, maxLength: 2000 },
                },
              },
            },
          },
        },
        responses: { 200: ok("Review updated", { $ref: "#/components/schemas/Review" }), 400: bad(), 401: bad(), 403: bad(), 404: bad() },
      },
      delete: {
        tags: ["Reviews"],
        summary: "Delete my review",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Review deleted"), 401: bad(), 403: bad(), 404: bad() },
      },
    },
    "/wishlist": {
      get: {
        tags: ["Wishlist"],
        summary: "Get my wishlist with full product data",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: {
          200: ok("Wishlist", {
            type: "object",
            properties: {
              products: { type: "array", items: { $ref: "#/components/schemas/Product" } },
              count: { type: "integer", example: 2 },
            },
          }),
          401: bad(),
        },
      },
      delete: {
        tags: ["Wishlist"],
        summary: "Clear my wishlist",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Wishlist cleared"), 401: bad() },
      },
    },
    "/wishlist/{id}": {
      parameters: [idParam],
      post: {
        tags: ["Wishlist"],
        summary: "Add product to wishlist",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Wishlist"), 400: bad(), 401: bad(), 404: bad() },
      },
      delete: {
        tags: ["Wishlist"],
        summary: "Remove product from wishlist",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: ok("Wishlist"), 401: bad() },
      },
    },
    "/newsletter/subscribe": {
      post: {
        tags: ["Support"],
        summary: "Subscribe email to newsletter",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: { email: { type: "string", format: "email" } },
              },
            },
          },
        },
        responses: { 200: ok("Subscribed"), 201: ok("Subscribed"), 400: bad() },
      },
    },
    "/contact": {
      post: {
        tags: ["Support"],
        summary: "Send contact message",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "message"],
                properties: {
                  name: { type: "string" },
                  email: { type: "string", format: "email" },
                  subject: { type: "string" },
                  message: { type: "string", minLength: 10 },
                },
              },
            },
          },
        },
        responses: { 201: ok("Message received with reference code"), 400: bad() },
      },
    },
  },
};

const swaggerSpec = swaggerJsdoc({
  definition,
  apis: [],
});

module.exports = swaggerSpec;
