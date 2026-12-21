-- Durable product photos survive service restarts without external storage credentials.
CREATE TABLE IF NOT EXISTS product_photos (
  id UUID PRIMARY KEY,
  mime TEXT NOT NULL CHECK (mime IN ('image/png', 'image/jpeg', 'image/webp')),
  data BYTEA NOT NULL CHECK (octet_length(data) <= 5242880),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
