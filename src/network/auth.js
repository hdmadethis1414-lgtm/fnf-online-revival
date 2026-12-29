const bcrypt = require("bcrypt");
const crypto = require("crypto");
const { randomUUID } = require("crypto");
const { pool } = require("../db");
const { PROTOCOL_VERSION } = require("./protocol");

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function handleAuth(req, res) {
  try {
    const { protocol, name, password } = req.body || {};

    if (Number(protocol) !== PROTOCOL_VERSION) {
      return res.json({
        ok: false,
        error: "Protocol mismatch"
      });
    }

    if (
      typeof name !== "string" ||
      name.length < 3 ||
      name.length > 16 ||
      !/^[\x21-\x7E]+$/.test(name)
    ) {
      return res.json({
        ok: false,
        error: "Invalid username"
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 6 ||
      password.length > 64 ||
      !/^[\x21-\x7E]+$/.test(password)
    ) {
      return res.json({
        ok: false,
        error: "Invalid password"
      });
    }

    const usernameLower = name.toLowerCase();

    const existing = await pool.query(
      "SELECT * FROM users WHERE username_lower = $1",
      [usernameLower]
    );

    let user;

    if (existing.rows.length > 0) {
      user = existing.rows[0];

      const valid = await bcrypt.compare(
        password,
        user.password_hash
      );

      if (!valid) {
        return res.json({
          ok: false,
          error: "Incorrect password"
        });
      }
    } else {
      const passwordHash = await bcrypt.hash(password, 12);

      user = {
        id: randomUUID(),
        username: name,
        password_hash: passwordHash
      };
    }

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);

    if (existing.rows.length > 0) {
      await pool.query(
        "UPDATE users SET token_hash = $1 WHERE id = $2",
        [tokenHash, user.id]
      );
    } else {
      await pool.query(
        `INSERT INTO users
         (id, username, username_lower, password_hash, token_hash)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          user.id,
          user.username,
          usernameLower,
          user.password_hash,
          tokenHash
        ]
      );
    }

    return res.json({
      ok: true,
      name: user.username,
      token
    });

  } catch (error) {
    console.error("Authentication error:", error);

    return res.json({
      ok: false,
      error: "Authentication unavailable"
    });
  }
}

async function verifyToken(token) {
  if (typeof token !== "string" || !token) return null;

  const result = await pool.query(
    "SELECT id, username FROM users WHERE token_hash = $1",
    [hashToken(token)]
  );

  return result.rows[0] || null;
}

module.exports = {
  handleAuth,
  verifyToken
};
