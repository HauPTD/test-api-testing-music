const Joi = require("joi");

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  name: Joi.string().min(1).required(),
  role: Joi.string().valid("user", "admin").optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(1).optional(),
  avatarUrl: Joi.string().uri().optional(),
  bio: Joi.string().max(280).optional(),
});

const trackCreateSchema = Joi.object({
  title: Joi.string().min(1).required(),
  artist: Joi.string().min(1).required(),
  album: Joi.string().min(1).optional(),
  genre: Joi.string().min(1).required(),
  durationSec: Joi.number().integer().min(1).required(),
  releaseDate: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

const trackUpdateSchema = Joi.object({
  title: Joi.string().min(1).optional(),
  artist: Joi.string().min(1).optional(),
  album: Joi.string().min(1).optional().allow(null, ""),
  genre: Joi.string().min(1).optional(),
  durationSec: Joi.number().integer().min(1).optional(),
  releaseDate: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .allow(null, ""),
}).min(1);

const trackListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  q: Joi.string().min(1).optional(),
  genre: Joi.string().min(1).optional(),
});

const playlistCreateSchema = Joi.object({
  name: Joi.string().min(1).required(),
  description: Joi.string().max(500).optional(),
  isPublic: Joi.boolean().optional(),
});

const playlistUpdateSchema = Joi.object({
  name: Joi.string().min(1).optional(),
  description: Joi.string().max(500).optional(),
  isPublic: Joi.boolean().optional(),
}).min(1);

const playlistAddTrackSchema = Joi.object({
  trackId: Joi.string().hex().length(24).required(),
});

const playlistIdParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

const trackIdParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

const playlistTrackParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
  trackId: Joi.string().hex().length(24).required(),
});

module.exports = {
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
};
