const { randomUUID } = require("crypto");
const { PROTOCOL_VERSION } = require("./protocol");

const sessions = new Map();

function handlePoll(req, res) {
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
        msgs: [{ t: "error", msg: "Protocol mismatch" }]
      });
    }

    const newSid = randomUUID();

    session = {
      sid: newSid,
      name: String(hello.name || "Player"),
      device: String(hello.device || "unknown"),
      inbox: []
    };

    sessions.set(newSid, session);

    return res.json({
      sid: newSid,
      now: Date.now(),
      msgs: [{
        t: "welcome",
        name: "FNF Online Revival",
        mapv: 0,
        modv: "revival"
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
}

module.exports = { handlePoll, sessions };
