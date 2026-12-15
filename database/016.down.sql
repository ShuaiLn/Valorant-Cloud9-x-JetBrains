-- Drain the worker and retain the private ledger before an authorized rollback.
DO $body$ BEGIN
 IF EXISTS(SELECT FROM private.ai_requests) THEN RAISE EXCEPTION 'Retain AI accounting before rollback'; END IF;
END $body$;
DROP TABLE private.ai_interpretations,private.ai_usage,private.ai_reservations,private.ai_requests,
 private.export_receipts,private.briefing_items,private.report_sections,private.report_versions,
 private.ai_reports,private.ai_audit,private.ai_settings;
