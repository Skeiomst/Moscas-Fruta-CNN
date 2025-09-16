CREATE TABLE tblfarms (
	idFarms SERIAL PRIMARY KEY,
	name TEXT,
	location TEXT,
	created_at TIMESTAMP DEFAULT timezone('America/Mexico_City', now())
)