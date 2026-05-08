const Track = require("../models/Track");

const seedTracks = [
  {
    title: "Ocean Drive",
    artist: "Neon Echo",
    album: "City Lights",
    genre: "electronic",
    durationSec: 215,
    releaseDate: "2022-08-01",
  },
  {
    title: "Midnight Bloom",
    artist: "Luna Vale",
    album: "Afterglow",
    genre: "indie",
    durationSec: 189,
    releaseDate: "2021-05-12",
  },
];

const seedIfEmpty = async () => {
  const count = await Track.countDocuments();
  if (count === 0) {
    await Track.insertMany(seedTracks);
  }
};

module.exports = { seedIfEmpty };
