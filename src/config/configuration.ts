export default () => ({
  port: Number(process.env.PORT || 3000),

  mongodb: {
    uri: process.env.MONGODB_URI,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '60m',
  },

  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 12),
});