const express = require("express");
const controllers = require("./controllers");
const { requireAuth, requireAdmin } = require("./middleware/auth");
const { validate } = require("./middleware/validate");
const {
  registerSchema,
  loginSchema,
  updateUserSchema,
  trackCreateSchema,
  trackUpdateSchema,
  trackListQuerySchema,
  playlistCreateSchema,
  playlistUpdateSchema,
  playlistAddTrackSchema,
  playlistIdParamSchema,
  trackIdParamSchema,
  playlistTrackParamSchema,
} = require("./validators");

const router = express.Router();

// Health
router.get("/health", controllers.health);

// Auth
router.post(
  "/auth/register",
  validate({ body: registerSchema }),
  controllers.register,
);
router.post("/auth/login", validate({ body: loginSchema }), controllers.login);

// Users
router.get("/users/me", requireAuth, controllers.getMe);
router.put(
  "/users/me",
  requireAuth,
  validate({ body: updateUserSchema }),
  controllers.updateMe,
);

// Tracks
router.get(
  "/tracks",
  validate({ query: trackListQuerySchema }),
  controllers.listTracks,
);
router.get(
  "/tracks/:id",
  validate({ params: trackIdParamSchema }),
  controllers.getTrack,
);
router.post(
  "/tracks",
  requireAuth,
  requireAdmin,
  validate({ body: trackCreateSchema }),
  controllers.createTrack,
);
router.put(
  "/tracks/:id",
  requireAuth,
  requireAdmin,
  validate({ params: trackIdParamSchema, body: trackUpdateSchema }),
  controllers.updateTrack,
);
router.delete(
  "/tracks/:id",
  requireAuth,
  requireAdmin,
  validate({ params: trackIdParamSchema }),
  controllers.deleteTrack,
);

// Genres
router.get("/genres", controllers.listGenres);

// Playlists
router.post(
  "/playlists",
  requireAuth,
  validate({ body: playlistCreateSchema }),
  controllers.createPlaylist,
);
router.get("/playlists/me", requireAuth, controllers.listMyPlaylists);
router.get(
  "/playlists/:id",
  requireAuth,
  validate({ params: playlistIdParamSchema }),
  controllers.getPlaylist,
);
router.put(
  "/playlists/:id",
  requireAuth,
  validate({ params: playlistIdParamSchema, body: playlistUpdateSchema }),
  controllers.updatePlaylist,
);
router.delete(
  "/playlists/:id",
  requireAuth,
  validate({ params: playlistIdParamSchema }),
  controllers.deletePlaylist,
);
router.post(
  "/playlists/:id/tracks",
  requireAuth,
  validate({ params: playlistIdParamSchema, body: playlistAddTrackSchema }),
  controllers.addTrackToPlaylist,
);
router.delete(
  "/playlists/:id/tracks/:trackId",
  requireAuth,
  validate({ params: playlistTrackParamSchema }),
  controllers.removeTrackFromPlaylist,
);

module.exports = router;
