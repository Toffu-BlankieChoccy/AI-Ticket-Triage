CREATE TABLE IF NOT EXISTS tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 120),
  priority TEXT NOT NULL CHECK(priority IN ('P0','P1','P2','unknown')),
  team TEXT NOT NULL CHECK(team IN ('billing','auth','ui','other','unknown')),
  reproduction_steps TEXT CHECK(reproduction_steps IS NULL OR
    (json_valid(reproduction_steps) AND json_type(reproduction_steps) = 'array'
      AND json_array_length(reproduction_steps) BETWEEN 1 AND 20)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
