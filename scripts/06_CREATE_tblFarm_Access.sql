CREATE TABLE tblfarm_access (
	idFarm_access SERIAL PRIMARY KEY,
	idUser INT REFERENCES tblusers(idUsers) ON DELETE CASCADE,
	idFarm INT REFERENCES tblfarms(idFarms) ON DELETE CASCADE,
	role TEXT DEFAULT 'viewer',
	created_at TIMESTAMP DEFAULT timezone('America/Mexico_City', now()),
	UNIQUE(idUser, idFarm)
)