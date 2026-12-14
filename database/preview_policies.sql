-- Preserve owner isolation while evaluating request settings once per statement.
ALTER POLICY scoped ON private.jobs USING (
    owner::text = (SELECT current_setting('match.owner',true))
    OR (SELECT current_setting('match.internal',true))='on'
);
ALTER POLICY scoped ON private.sessions USING (
    owner::text = (SELECT current_setting('match.owner',true))
    OR (SELECT current_setting('match.internal',true))='on'
);
ALTER TABLE private.preview_origin ENABLE ROW LEVEL SECURITY;
