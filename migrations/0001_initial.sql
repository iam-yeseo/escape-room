-- One save for each browser and episode, picked up again from any tab of that browser.
-- `owner` is the SHA-256 of the browser's cookie value, so this table cannot be turned back into cookies.
CREATE TABLE runs (
  owner TEXT NOT NULL,
  episode INTEGER NOT NULL,
  run_id TEXT NOT NULL,
  revision INTEGER NOT NULL,
  state TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (owner, episode)
);
-- Saves nobody has touched for thirty days are swept by the hourly Cron.
CREATE INDEX runs_idle ON runs(updated_at);

-- One best time for each browser and episode. These are the rankings, and they are kept.
CREATE TABLE bests (
  owner TEXT NOT NULL,
  episode INTEGER NOT NULL,
  name TEXT NOT NULL,
  ms INTEGER NOT NULL CHECK (ms >= 0),
  hints INTEGER NOT NULL CHECK (hints >= 0),
  finished INTEGER NOT NULL,
  PRIMARY KEY (owner, episode)
);
CREATE INDEX bests_order ON bests(episode, ms, finished, owner);

-- New saves begun from one network within the hour. `bucket` is a hash, never an address.
CREATE TABLE start_limits (
  bucket TEXT PRIMARY KEY,
  starts INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX start_limits_expiry ON start_limits(expires_at);

-- Set `enabled` to 0 and nobody can begin a new game; a game already begun can still be finished.
CREATE TABLE switches (
  name TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL CHECK (enabled IN (0, 1))
);
INSERT INTO switches (name, enabled) VALUES ('new_games', 1);
