CREATE TABLE IF NOT EXISTS visits(
 day TEXT NOT NULL, channel TEXT NOT NULL, path TEXT NOT NULL, kind TEXT NOT NULL,
 source TEXT NOT NULL, ref TEXT NOT NULL, action TEXT NOT NULL, evidence TEXT NOT NULL,
 n INTEGER NOT NULL DEFAULT 1,
 PRIMARY KEY(day,channel,path,kind,source,ref,action,evidence)
) WITHOUT ROWID;
