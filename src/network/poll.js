const { randomUUID } = require("crypto");
const { PROTOCOL_VERSION } = require("./protocol");
const { verifyToken } = require("./auth");
const { routeMessage } = require("./router");

const sessions = new Map();

async function handlePoll(req, res) {
  try {
    const { sid, out } = req.body || {};
    const messages = Array.isArray(out) ? out : [];

    let session = sid ? sessions.get(sid) : null;

    if (sid && !session) {
      return res.json({
        error: "bad_session",
        msgs: []
      });
    }

    if (!session) {
      const hello = messages.find(m => m.t === "hello");

      if (!hello) {
        return res.json({ msgs: [] });
      }

      if (Number(hello.protocol) !== PROTOCOL_VERSION) {
        return res.json({
          error: "protocol_mismatch",
          msgs: []
        });
      }

      const user = await verifyToken(hello.token);

      if (!user || user.username !== hello.name) {
        return res.json({
          error: "auth",
          msgs: []
        });
      }

      const newSid = randomUUID();

      session = {
        sid: newSid,
        userId: user.id,
        name: user.username,
        device: String(hello.device || "unknown"),
        inbox: []
      };

      sessions.set(newSid, session);

      return res.json({
        sid: newSid,
        now: Date.now(),
        msgs: [{
          t: "welcome",
          name: user.username
        }]
      });
    }

    for (const message of messages) {
      if (message.t === "bye") {
        sessions.delete(session.sid);
        return res.json({ msgs: [] });
      }
    }

    return res.json({
      sid: session.sid,
      now: Date.now(),
      msgs: session.inbox.splice(0)
    });

  } catch (error) {
    console.error("Poll error:", error);

    return res.status(500).json({
      error: "server_error",
      msgs: []
    });
  }
}

module.exports = {
  handlePoll,
  sessions
};
