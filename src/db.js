const mongoose = require("mongoose");
const { seedIfEmpty } = require("./data/seed");

const connectDatabase = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI env var");
  }

  await mongoose.connect(uri, {
    autoIndex: true,
  });

  await seedIfEmpty();
};

module.exports = { connectDatabase };
