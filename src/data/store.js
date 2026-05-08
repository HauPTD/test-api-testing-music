const nowISO = () => new Date().toISOString();

const store = {
  users: [],
  tracks: [
    {
      id: "trk_1",
      title: "Ocean Drive",
      artist: "Neon Echo",
      album: "City Lights",
      genre: "electronic",
      durationSec: 215,
      releaseDate: "2022-08-01",
      createdBy: "seed",
      createdAt: nowISO(),
      updatedAt: nowISO(),
    },
    {
      id: "trk_2",
      title: "Midnight Bloom",
      artist: "Luna Vale",
      album: "Afterglow",
      genre: "indie",
      durationSec: 189,
      releaseDate: "2021-05-12",
      createdBy: "seed",
      createdAt: nowISO(),
      updatedAt: nowISO(),
    },
  ],
  playlists: [],
  genres: ["electronic", "indie"],
};

const counters = {
  usr: 1,
  trk: 3,
  pl: 1,
};

const createId = (prefix) => {
  const value = counters[prefix] || 1;
  counters[prefix] = value + 1;
  return `${prefix}_${value}`;
};

module.exports = {
  store,
  createId,
  nowISO,
};
