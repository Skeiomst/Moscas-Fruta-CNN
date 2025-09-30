CREATE TABLE tblcounts (
	idCount SERIAL PRIMARY KEY,
	idTrap INT REFERENCES tbltraps(idTraps) ON DELETE CASCADE,
	counted_at TIMESTAMP NOT NULL,
	count_moscas INT NOT NULL,
	count_mayates INT NOT NULL,
	count_chicharritas INT NOT NULL,
	count_otros INT NOT NULL,
	source TEXT,
	created_at TIMESTAMP DEFAULT timezone('America/Mexico_City', now())
)