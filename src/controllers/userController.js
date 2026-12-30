const userModel = require('../models/userModel');

function parseId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function parseBody(body) {
  const nombre = String(body?.nombre || '').trim();
  const edad = Number(body?.edad);
  const habilidades = String(body?.habilidades || '').trim();

  if (!nombre || Number.isNaN(edad) || !habilidades) {
    return null;
  }
  return { nombre, edad, habilidades };
}

async function list(req, res, next) {
  try {
    const rows = await userModel.getActiveUsers();
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = parseBody(req.body);
    if (!data) {
      return res.status(400).json({ error: 'Datos inválidos' });
    }
    const created = await userModel.createUser(data);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const data = parseBody(req.body);
    if (!data) {
      return res.status(400).json({ error: 'Datos inválidos' });
    }

    const updated = await userModel.updateUser(id, data);
    if (!updated) {
      return res.status(404).json({ error: 'Registro no encontrado' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const deleted = await userModel.softDeleteUser(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Registro no encontrado' });
    }
    res.json(deleted);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };