const { sessions } = require("./sessions");

const handlers = new Map();

function register(type, handler) {
  handlers.set(type, handler);
}

async function routeMessage(session, message) {
  if (!message || typeof message.t !== "string") {
    return;
  }

  if (message.t === "bye") {
    sessions.delete(session.sid);
    return;
  }

  const handler = handlers.get(message.t);

  if (!handler) {
    console.log(
      `Unhandled V-Slice message: ${message.t}`
    );
    return;
  }

  try {
    await handler(session, message);
  } catch (error) {
    console.error(
      `Message handler error (${message.t}):`,
      error
    );
  }
}

// Initial matchmaking queue
const matchmakingQueue = [];

register("queue", (session, message) => {
  const alreadyQueued = matchmakingQueue.some(
    player => player.sid === session.sid
  );

  if (!alreadyQueued) {
    matchmakingQueue.push({
      sid: session.sid,
      userId: session.userId,
      name: session.name,
      mode: message.mode || "normal",
      party: message.party === true,
      matchMods: message.matchMods === true,
      mods: Array.isArray(message.mods)
        ? message.mods
        : []
    });
  }
});

register("cancel", session => {
  const index = matchmakingQueue.findIndex(
    player => player.sid === session.sid
  );

  if (index !== -1) {
    matchmakingQueue.splice(index, 1);
  }
});

module.exports = {
  routeMessage,
  register,
  matchmakingQueue
};
