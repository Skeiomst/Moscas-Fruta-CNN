CREATE TABLE tbltraps (
	idTraps SERIAL PRIMARY KEY,
	farm_id INT REFERENCES tblfarms(idFarms) ON DELETE CASCADE,
	name TEXT,
	position TEXT,
	created_at TIMESTAMP DEFAULT timezone('America/Mexico_City', now())
)