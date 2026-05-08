const fs = require("fs");
const path = require("path");
const swaggerUi = require("swagger-ui-express");

const swaggerSpecPath = path.join(__dirname, "swagger.json");
const swaggerSpec = JSON.parse(fs.readFileSync(swaggerSpecPath, "utf-8"));

const setupSwagger = (app) => {
  app.get("/swagger.json", (req, res) => {
    res.json(swaggerSpec);
  });

  app.get("/api/swagger.json", (req, res) => {
    res.json(swaggerSpec);
  });

  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use("/api/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

module.exports = { setupSwagger };
