CREATE FUNCTION guard_part_insert() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE current_head integer;
BEGIN
  SELECT head INTO current_head FROM portfolios WHERE workspace=NEW.workspace FOR UPDATE;
  IF NEW.rev <> COALESCE(current_head,0)+1 THEN RAISE EXCEPTION 'Sealed revision'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER seal_parts BEFORE INSERT ON revision_parts FOR EACH ROW EXECUTE FUNCTION guard_part_insert();
CREATE FUNCTION advance_head() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.head IS DISTINCT FROM COALESCE(OLD.head,0)+1 OR NOT EXISTS (
    SELECT 1 FROM revision_parts WHERE workspace=NEW.workspace AND rev=NEW.head
  ) THEN RAISE EXCEPTION 'Invalid head'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER forward_only BEFORE UPDATE ON portfolios FOR EACH ROW EXECUTE FUNCTION advance_head();
CREATE TRIGGER keep_media BEFORE DELETE OR UPDATE OF workspace,artwork,media,asset ON originals FOR EACH ROW EXECUTE FUNCTION reject_change();
CREATE TRIGGER keep_withdrawal BEFORE UPDATE OF withdrawn ON originals FOR EACH ROW WHEN (OLD.withdrawn AND NOT NEW.withdrawn) EXECUTE FUNCTION reject_change();
