// Lightweight Server-Sent Events (SSE) broadcaster keyed by userId
const clientsByUser = new Map();

function addClient(userId, res) {
  const key = String(userId);
  if (!clientsByUser.has(key)) {
    clientsByUser.set(key, new Set());
  }
  clientsByUser.get(key).add(res);

  res.on('close', () => {
    const set = clientsByUser.get(key);
    if (set) {
      set.delete(res);
      if (set.size === 0) clientsByUser.delete(key);
    }
  });
}

function sendEventToUser(userId, eventName, payload) {
  const key = String(userId);
  const set = clientsByUser.get(key);
  if (!set || set.size === 0) return;

  const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of set) {
    try {
      res.write(data);
    } catch {
      set.delete(res);
    }
  }
}

module.exports = {
  addClient,
  sendEventToUser
};
