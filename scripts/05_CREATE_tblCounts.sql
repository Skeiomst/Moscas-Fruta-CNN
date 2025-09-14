CREATE TABLE tblcounts (
	idCount SERIAL PRIMARY KEY,
	idTrap INT REFERENCES tbltraps(idTraps) ON DELETE CASCADE,
	counted_at TIMESTAMP NOT NULL,
	count INT NOT NULL,
	source TEXT,
	created_at TIMESTAMP DEFAULT timezone('America/Mexico_City', now())
)