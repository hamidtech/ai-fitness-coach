CREATE TABLE IF NOT EXISTS fa_sessions (token TEXT PRIMARY KEY, owner TEXT NOT NULL, kind TEXT NOT NULL, expires INTEGER NOT NULL, data TEXT);
CREATE INDEX IF NOT EXISTS fa_owner ON fa_sessions(owner,kind);
CREATE TABLE IF NOT EXISTS fa_log (owner TEXT NOT NULL, id TEXT NOT NULL, rev INTEGER NOT NULL, state TEXT NOT NULL, payload TEXT NOT NULL, source TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY(owner,id,rev));
CREATE INDEX IF NOT EXISTS fa_dates ON fa_log(owner,state,updated);
CREATE TABLE IF NOT EXISTS fa_files(owner TEXT NOT NULL, id TEXT NOT NULL, bytes INTEGER NOT NULL, mime TEXT NOT NULL, digest TEXT NOT NULL, created INTEGER NOT NULL,PRIMARY KEY(owner,id));
CREATE TABLE IF NOT EXISTS fa_admin (slot INTEGER PRIMARY KEY CHECK(slot=1), owner TEXT UNIQUE, activation TEXT UNIQUE, expires INTEGER);
CREATE TABLE IF NOT EXISTS fa_members(owner TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, joined INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS fa_grants(id TEXT PRIMARY KEY, owner TEXT NOT NULL, viewer TEXT NOT NULL, scope TEXT NOT NULL, state TEXT NOT NULL, updated INTEGER NOT NULL, CHECK(owner<>viewer));
CREATE UNIQUE INDEX IF NOT EXISTS fa_open_grant ON fa_grants(owner,viewer) WHERE state IN ('pending','active');
CREATE INDEX IF NOT EXISTS fa_recipient ON fa_grants(viewer,state);
CREATE TABLE IF NOT EXISTS fa_events (id INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT NOT NULL, event TEXT NOT NULL, at INTEGER NOT NULL, notify INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS fa_inbox ON fa_events(who,notify,id);
CREATE TRIGGER IF NOT EXISTS fa_share_request AFTER INSERT ON fa_grants BEGIN
INSERT INTO fa_events(who,event,at,notify) VALUES(NEW.viewer,'New read-only invitation',NEW.updated,1),(NEW.owner,'Invitation sent',NEW.updated,1);
END;
CREATE TRIGGER IF NOT EXISTS fa_share_status AFTER UPDATE OF state ON fa_grants BEGIN
INSERT INTO fa_events(who,event,at,notify) VALUES(NEW.viewer,'Shared access · '||NEW.state,NEW.updated,1),(NEW.owner,'Sharing · '||NEW.state,NEW.updated,1);
END;
CREATE TRIGGER IF NOT EXISTS fa_new_log AFTER INSERT ON fa_log BEGIN
INSERT INTO fa_events(who,event,at,notify) VALUES(NEW.owner,NEW.source||' · '||NEW.state,NEW.updated,NEW.state='draft');
INSERT INTO fa_events(who,event,at,notify) SELECT viewer,'Shared records updated',NEW.updated,1 FROM fa_grants WHERE owner=NEW.owner AND state='active' AND NEW.state='approved' AND EXISTS(SELECT 1 FROM json_each(scope) WHERE value=json_extract(NEW.payload,'$.kind')) AND NOT EXISTS(SELECT 1 FROM fa_events WHERE who=viewer AND event='Shared records updated' AND at>NEW.updated-60000);
END;
CREATE TRIGGER IF NOT EXISTS fa_login_event AFTER INSERT ON fa_sessions WHEN NEW.kind='browser' BEGIN
INSERT INTO fa_events(who,event,at) VALUES(NEW.owner,'Sign in',unixepoch()*1000);
END;
CREATE TRIGGER IF NOT EXISTS fa_file_event AFTER INSERT ON fa_files BEGIN
INSERT INTO fa_events(who,event,at) VALUES(NEW.owner,'Private upload',NEW.created);
END;
CREATE TABLE IF NOT EXISTS fa_identity(
  subject TEXT PRIMARY KEY, owner TEXT NOT NULL UNIQUE, username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  salt TEXT NOT NULL, verifier TEXT NOT NULL, created INTEGER NOT NULL,
  failures INTEGER NOT NULL DEFAULT 0, next_try INTEGER NOT NULL DEFAULT 0,
  theme TEXT NOT NULL DEFAULT 'ocean', profile_mcp INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS fa_traffic(day TEXT NOT NULL, dimension TEXT NOT NULL, label TEXT NOT NULL, hits INTEGER NOT NULL, PRIMARY KEY(day,dimension,label));
CREATE TABLE IF NOT EXISTS fa_research(owner TEXT NOT NULL, purpose TEXT NOT NULL, enabled INTEGER NOT NULL, changed INTEGER NOT NULL, PRIMARY KEY(owner,purpose));
CREATE TABLE IF NOT EXISTS fa_research_audit(owner TEXT NOT NULL, purpose TEXT NOT NULL, enabled INTEGER NOT NULL, changed INTEGER NOT NULL, version INTEGER NOT NULL);
CREATE TRIGGER IF NOT EXISTS fa_permission_added AFTER INSERT ON fa_research BEGIN
INSERT INTO fa_research_audit VALUES(NEW.owner,NEW.purpose,NEW.enabled,NEW.changed,1);
END;
CREATE TRIGGER IF NOT EXISTS fa_permission_updated AFTER UPDATE OF enabled ON fa_research WHEN OLD.enabled<>NEW.enabled BEGIN
INSERT INTO fa_research_audit VALUES(NEW.owner,NEW.purpose,NEW.enabled,NEW.changed,1);
END;
CREATE TABLE IF NOT EXISTS fa_search(day TEXT PRIMARY KEY, clicks INTEGER NOT NULL, impressions INTEGER NOT NULL, position REAL, source TEXT NOT NULL, updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS fa_search_setup(id INTEGER PRIMARY KEY CHECK(id=1), verification TEXT);
CREATE TRIGGER IF NOT EXISTS fa_signin_v2 AFTER INSERT ON fa_sessions WHEN NEW.kind='access-browser' BEGIN
INSERT INTO fa_events(who,event,at) VALUES(NEW.owner,'Sign in',unixepoch()*1000);
END;
CREATE INDEX IF NOT EXISTS fa_event_date ON fa_events(at,who);
