// In production the frontend (Vercel) proxies /api/* to this backend, so the
// cookie is first-party and "lax" works. Secure cookies need HTTPS, so they are
// only switched on in production.
const isProd = process.env.NODE_ENV === "production";

const cookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: process.env.COOKIE_SAMESITE || "lax",
    maxAge: 60 * 60 * 1000,
};

module.exports = cookieOptions;
