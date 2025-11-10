require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const seedDatabase = async () => {
  const client = await pool.connect();
  try {
    console.log('Iniciando o processo de seed...');

    // Cria a tabela de usuários se ela não existir
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Tabela "users" criada com sucesso ou já existente.');
    
  } catch (error) {
    console.error('Erro durante o processo de seed:', error);
  } finally {
    client.release();
    pool.end();
    console.log('Processo de seed finalizado.');
  }
};

seedDatabase();
