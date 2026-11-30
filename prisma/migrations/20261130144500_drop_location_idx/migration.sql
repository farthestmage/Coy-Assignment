-- Drop the unused bounding-box location index; the feed query no longer
-- filters by latitude/longitude range so this index is never hit.
DROP INDEX IF EXISTS users_active_location_idx;
