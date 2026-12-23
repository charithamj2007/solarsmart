import session from 'express-session'

const SESSION_FALLBACK_TTL = 24 * 60 * 60 * 1000

function getExpiry(sess) {
  const expiresAt = sess.cookie?.expires
    ? new Date(sess.cookie.expires).getTime()
    : Date.now() + SESSION_FALLBACK_TTL
  return Number.isFinite(expiresAt) ? expiresAt : Date.now() + SESSION_FALLBACK_TTL
}

export default class SQLiteSessionStore extends session.Store {
  constructor(db) {
    super()
    this.db = db
    this.getStatement = db.prepare('SELECT sess, expires FROM sessions WHERE sid = ?')
    this.setStatement = db.prepare(`
      INSERT INTO sessions (sid, sess, expires, user_id)
      VALUES (@sid, @sess, @expires, @userId)
      ON CONFLICT(sid) DO UPDATE SET
        sess = excluded.sess,
        expires = excluded.expires,
        user_id = excluded.user_id
    `)
    this.destroyStatement = db.prepare('DELETE FROM sessions WHERE sid = ?')
    this.touchStatement = db.prepare('UPDATE sessions SET expires = ? WHERE sid = ?')
  }

  get(sid, callback) {
    try {
      const row = this.getStatement.get(sid)
      if (!row) return callback(null, null)
      if (row.expires <= Date.now()) {
        this.destroyStatement.run(sid)
        return callback(null, null)
      }
      return callback(null, JSON.parse(row.sess))
    } catch (error) {
      return callback(error)
    }
  }

  set(sid, sess, callback = () => {}) {
    try {
      this.setStatement.run({
        sid,
        sess: JSON.stringify(sess),
        expires: getExpiry(sess),
        userId: Number.isInteger(sess.userId) ? sess.userId : null,
      })
      callback(null)
    } catch (error) {
      callback(error)
    }
  }

  destroy(sid, callback = () => {}) {
    try {
      this.destroyStatement.run(sid)
      callback(null)
    } catch (error) {
      callback(error)
    }
  }

  touch(sid, sess, callback = () => {}) {
    try {
      this.touchStatement.run(getExpiry(sess), sid)
      callback(null)
    } catch (error) {
      callback(error)
    }
  }
}
