const pool = require('../config/db');

async function getActiveUsers() {
  const r = await pool.query(
    'SELECT * FROM usuarios WHERE estatus = 1 ORDER BY id ASC'
  );
  return r.rows;
}

async function createUser({ nombre, edad, habilidades }) {
  const r = await pool.query(
    `INSERT INTO usuarios (nombre, edad, habilidades, estatus)
     VALUES ($1, $2, $3, 1)
     RETURNING *`,
    [nombre, edad, habilidades]
  );
  return r.rows[0];
}

async function updateUser(id, { nombre, edad, habilidades }) {
  const r = await pool.query(
    `UPDATE usuarios
     SET nombre = $1, edad = $2, habilidades = $3
     WHERE id = $4
     RETURNING *`,
    [nombre, edad, habilidades, id]
  );
  return r.rows[0] || null;
}

async function softDeleteUser(id) {
  const r = await pool.query(
    `UPDATE usuarios
     SET estatus = 2
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return r.rows[0] || null;
}

module.exports = {
  getActiveUsers,
  createUser,
  updateUser,
  softDeleteUser,
};