const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /users -> solo activos (estatus = 1)
router.get('/', async (req, res, next) => {
  try {
    const r = await pool.query(
      'SELECT * FROM usuarios WHERE estatus = 1 ORDER BY id ASC'
    );
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
});

// POST /users -> crear con estatus = 1
router.post('/', async (req, res, next) => {
  try {
    const nombre = String(req.body.nombre || '').trim();
    const edad = Number(req.body.edad);
    const habilidades = String(req.body.habilidades || '').trim();

    if (!nombre || Number.isNaN(edad) || !habilidades) {
      return res.status(400).json({ error: 'Datos inválidos' });
    }

    const r = await pool.query(
      `INSERT INTO usuarios (nombre, edad, habilidades, estatus)
       VALUES ($1, $2, $3, 1)
       RETURNING *`,
      [nombre, edad, habilidades]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /users/:id -> editar conservando estatus
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const nombre = String(req.body.nombre || '').trim();
    const edad = Number(req.body.edad);
    const habilidades = String(req.body.habilidades || '').trim();

    if (!nombre || Number.isNaN(edad) || !habilidades) {
      return res.status(400).json({ error: 'Datos inválidos' });
    }

    const r = await pool.query(
      `UPDATE usuarios
       SET nombre = $1, edad = $2, habilidades = $3
       WHERE id = $4
       RETURNING *`,
      [nombre, edad, habilidades, id]
    );
    if (!r.rows[0]) {
      return res.status(404).json({ error: 'Registro no encontrado' });
    }
    res.json(r.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /users/:id -> borrado lógico (estatus = 2)
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const r = await pool.query(
      `UPDATE usuarios
       SET estatus = 2
       WHERE id = $1
       RETURNING *`,
      [id]
    );
    if (!r.rows[0]) {
      return res.status(404).json({ error: 'Registro no encontrado' });
    }
    res.json(r.rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;