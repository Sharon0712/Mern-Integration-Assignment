const jwt = require("jsonwebtoken");

const checkAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    console.log("Authorization header:", authHeader);

    if (!authHeader) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;

    const secret = process.env.JWT_SECRET_KEY;
    if (!secret) {
      console.error("JWT secret is not set in environment");
      return res.status(500).json({ error: "Authentication not configured" });
    }

    const payload = jwt.verify(token, secret);
    if (!payload || !payload.id) {
      return res.status(401).json({ error: "Invalid token" });
    }

    // Attach decoded token to req.user for downstream handlers
    req.user = { id: payload.id, username: payload.username, role: payload.role };

    next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({ error: "Invalid token or token expired" });
  }
};

module.exports = checkAuth;
