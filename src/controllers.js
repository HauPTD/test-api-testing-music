const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const Track = require("./models/Track");
const Playlist = require("./models/Playlist");
const { errorResponse } = require("./utils/response");

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
const JWT_EXPIRES_IN = "12h";

const toPublicUser = (user) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  avatarUrl: user.avatarUrl || null,
  bio: user.bio || null,
  createdAt: user.createdAt,
});

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role, email: user.email }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

const pickUpdate = (source, fields) => {
  const update = {};
  fields.forEach((field) => {
    if (source[field] !== undefined) {
      update[field] = source[field];
    }
  });
  return update;
};

module.exports = {
  health(req, res) {
    return res.status(200).json({
      data: {
        status: "ok",
        uptimeSec: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  },
  async register(req, res, next) {
    try {
      const { email, password, name, role } = req.body;
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return errorResponse(
          res,
          400,
          "EMAIL_EXISTS",
          "Email already registered",
        );
      }

      const passwordHash = bcrypt.hashSync(password, 10);
      const user = await User.create({
        email: email.toLowerCase(),
        passwordHash,
        name,
        role: role || "user",
      });

      return res.status(201).json({
        data: {
          user: toPublicUser(user),
          token: signToken(user),
        },
      });
    } catch (err) {
      return next(err);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email: email.toLowerCase() });

      if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
        return errorResponse(
          res,
          401,
          "INVALID_CREDENTIALS",
          "Invalid email or password",
        );
      }

      return res.status(200).json({
        data: {
          token: signToken(user),
        },
      });
    } catch (err) {
      return next(err);
    }
  },

  async getMe(req, res, next) {
    try {
      return res.status(200).json({
        data: toPublicUser(req.user),
      });
    } catch (err) {
      return next(err);
    }
  },

  async updateMe(req, res, next) {
    try {
      const update = pickUpdate(req.body, ["name", "avatarUrl", "bio"]);
      const user = await User.findByIdAndUpdate(req.user.id, update, {
        new: true,
      });

      return res.status(200).json({
        data: toPublicUser(user),
      });
    } catch (err) {
      return next(err);
    }
  },

  async listTracks(req, res, next) {
    try {
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 10);
      const q = (req.query.q || "").trim();
      const genre = req.query.genre;

      const query = {};
      if (q) {
        const regex = new RegExp(q, "i");
        query.$or = [{ title: regex }, { artist: regex }, { album: regex }];
      }
      if (genre) {
        query.genre = genre;
      }

      const total = await Track.countDocuments(query);
      const start = (page - 1) * limit;
      const items = await Track.find(query).skip(start).limit(limit).lean();

      return res.status(200).json({
        data: {
          items,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        },
      });
    } catch (err) {
      return next(err);
    }
  },

  async getTrack(req, res, next) {
    try {
      const track = await Track.findById(req.params.id).lean();
      if (!track) {
        return errorResponse(res, 404, "TRACK_NOT_FOUND", "Track not found");
      }

      return res.status(200).json({ data: track });
    } catch (err) {
      return next(err);
    }
  },

  async createTrack(req, res, next) {
    try {
      const track = await Track.create({
        title: req.body.title,
        artist: req.body.artist,
        album: req.body.album || null,
        genre: req.body.genre,
        durationSec: req.body.durationSec,
        releaseDate: req.body.releaseDate || null,
        createdBy: req.user.id,
      });

      return res.status(201).json({ data: track });
    } catch (err) {
      return next(err);
    }
  },

  async updateTrack(req, res, next) {
    try {
      const update = pickUpdate(req.body, [
        "title",
        "artist",
        "album",
        "genre",
        "durationSec",
        "releaseDate",
      ]);

      if (update.album === "") update.album = null;
      if (update.releaseDate === "") update.releaseDate = null;

      const track = await Track.findByIdAndUpdate(req.params.id, update, {
        new: true,
        runValidators: true,
      });

      if (!track) {
        return errorResponse(res, 404, "TRACK_NOT_FOUND", "Track not found");
      }

      return res.status(200).json({ data: track });
    } catch (err) {
      return next(err);
    }
  },

  async deleteTrack(req, res, next) {
    try {
      const removed = await Track.findByIdAndDelete(req.params.id);
      if (!removed) {
        return errorResponse(res, 404, "TRACK_NOT_FOUND", "Track not found");
      }

      await Playlist.updateMany({}, { $pull: { trackIds: removed._id } });

      return res.status(200).json({ data: removed });
    } catch (err) {
      return next(err);
    }
  },

  async listGenres(req, res, next) {
    try {
      const genres = await Track.distinct("genre");
      return res.status(200).json({ data: genres });
    } catch (err) {
      return next(err);
    }
  },

  async createPlaylist(req, res, next) {
    try {
      const playlist = await Playlist.create({
        name: req.body.name,
        description: req.body.description || null,
        isPublic: req.body.isPublic || false,
        ownerId: req.user.id,
        trackIds: [],
      });

      return res.status(201).json({ data: playlist });
    } catch (err) {
      return next(err);
    }
  },

  async listMyPlaylists(req, res, next) {
    try {
      const items = await Playlist.find({ ownerId: req.user.id }).lean();
      return res.status(200).json({ data: items });
    } catch (err) {
      return next(err);
    }
  },

  async getPlaylist(req, res, next) {
    try {
      const playlist = await Playlist.findById(req.params.id)
        .populate("trackIds")
        .lean();

      if (!playlist) {
        return errorResponse(
          res,
          404,
          "PLAYLIST_NOT_FOUND",
          "Playlist not found",
        );
      }

      if (!playlist.isPublic && playlist.ownerId.toString() !== req.user.id) {
        return errorResponse(res, 403, "FORBIDDEN", "Playlist is private");
      }

      const tracks = playlist.trackIds || [];
      const trackIds = tracks.map((track) => track._id.toString());
      return res.status(200).json({
        data: {
          ...playlist,
          trackIds,
          tracks,
        },
      });
    } catch (err) {
      return next(err);
    }
  },

  async updatePlaylist(req, res, next) {
    try {
      const playlist = await Playlist.findById(req.params.id);
      if (!playlist) {
        return errorResponse(
          res,
          404,
          "PLAYLIST_NOT_FOUND",
          "Playlist not found",
        );
      }

      if (playlist.ownerId.toString() !== req.user.id) {
        return errorResponse(res, 403, "FORBIDDEN", "Not playlist owner");
      }

      const update = pickUpdate(req.body, ["name", "description", "isPublic"]);
      if (update.name !== undefined) playlist.name = update.name;
      if (update.description !== undefined)
        playlist.description = update.description;
      if (update.isPublic !== undefined) playlist.isPublic = update.isPublic;

      await playlist.save();
      return res.status(200).json({ data: playlist });
    } catch (err) {
      return next(err);
    }
  },

  async deletePlaylist(req, res, next) {
    try {
      const playlist = await Playlist.findById(req.params.id);
      if (!playlist) {
        return errorResponse(
          res,
          404,
          "PLAYLIST_NOT_FOUND",
          "Playlist not found",
        );
      }

      if (playlist.ownerId.toString() !== req.user.id) {
        return errorResponse(res, 403, "FORBIDDEN", "Not playlist owner");
      }

      await playlist.deleteOne();
      return res.status(200).json({ data: playlist });
    } catch (err) {
      return next(err);
    }
  },

  async addTrackToPlaylist(req, res, next) {
    try {
      const playlist = await Playlist.findById(req.params.id);
      if (!playlist) {
        return errorResponse(
          res,
          404,
          "PLAYLIST_NOT_FOUND",
          "Playlist not found",
        );
      }

      if (playlist.ownerId.toString() !== req.user.id) {
        return errorResponse(res, 403, "FORBIDDEN", "Not playlist owner");
      }

      const track = await Track.findById(req.body.trackId);
      if (!track) {
        return errorResponse(res, 404, "TRACK_NOT_FOUND", "Track not found");
      }

      const exists = playlist.trackIds.some(
        (trackId) => trackId.toString() === track.id,
      );
      if (!exists) {
        playlist.trackIds.push(track._id);
        await playlist.save();
      }

      return res.status(200).json({ data: playlist });
    } catch (err) {
      return next(err);
    }
  },

  async removeTrackFromPlaylist(req, res, next) {
    try {
      const playlist = await Playlist.findById(req.params.id);
      if (!playlist) {
        return errorResponse(
          res,
          404,
          "PLAYLIST_NOT_FOUND",
          "Playlist not found",
        );
      }

      if (playlist.ownerId.toString() !== req.user.id) {
        return errorResponse(res, 403, "FORBIDDEN", "Not playlist owner");
      }

      const before = playlist.trackIds.length;
      playlist.trackIds = playlist.trackIds.filter(
        (trackId) => trackId.toString() !== req.params.trackId,
      );

      if (playlist.trackIds.length === before) {
        return errorResponse(
          res,
          404,
          "TRACK_NOT_FOUND",
          "Track not found in playlist",
        );
      }

      await playlist.save();
      return res.status(200).json({ data: playlist });
    } catch (err) {
      return next(err);
    }
  },
};
