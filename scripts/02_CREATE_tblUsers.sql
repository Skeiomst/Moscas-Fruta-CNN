CREATE TABLE tblUsers (
	idUsers SERIAL PRIMARY KEY,
	username TEXT UNIQUE NOT NULL, 
	password_hash TEXT NOT NULL, 
	full_name TEXT,
	active BOOLEAN DEFAULT TRUE,
	created_at TIMESTAMP DEFAULT timezone('America/Mexico_City', now())
);