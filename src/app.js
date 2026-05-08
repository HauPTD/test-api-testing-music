require("dotenv").config();

const express = require("express");
const morgan = require("morgan");
const routes = require("./routes");
const { setupSwagger } = require("./swagger-setup");
const { connectDatabase } = require("./db");

const app = express();

app.use(express.json());
app.use(morgan("dev"));

setupSwagger(app);
app.use("/api", routes);

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
    },
  });
});

app.use((err, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Unexpected server error",
    },
  });
});

const startServer = async () => {
  await connectDatabase();

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://localhost:${port}`);
  });
};

startServer().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server", err);
  process.exit(1);
});
