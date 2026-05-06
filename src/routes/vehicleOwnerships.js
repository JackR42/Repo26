const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../db');
const { parseDateInput } = require('../validation');

router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim();
  const pool = await getPool();
  const result = await pool.request().input('q', sql.NVarChar, `%${q}%`).query(`
    SELECT vo.*, p.FirstName + ' ' + p.LastName AS PersonName, v.Registration
    FROM VehicleOwnership vo
    JOIN Person p ON p.PersonId = vo.PersonId
    JOIN Vehicle v ON v.VehicleId = vo.VehicleId
    WHERE @q = '%%' OR p.FirstName LIKE @q OR p.LastName LIKE @q OR v.Registration LIKE @q
    ORDER BY vo.OwnedFrom DESC
  `);
  res.render('vehicleOwnerships/index', { ownerships: result.recordset, q });
});

router.get('/new', async (req, res) => {
  const pool = await getPool();
  const [persons, vehicles] = await Promise.all([
    pool.request().query('SELECT PersonId, FirstName + \' \' + LastName AS Name FROM Person ORDER BY LastName'),
    pool.request().query('SELECT VehicleId, Registration FROM Vehicle ORDER BY Registration'),
  ]);
  res.render('vehicleOwnerships/form', { ownership: {}, persons: persons.recordset, vehicles: vehicles.recordset, action: '/vehicle-ownerships', method: 'POST' });
});

router.get('/:id/edit', async (req, res) => {
  const pool = await getPool();
  const [rec, persons, vehicles] = await Promise.all([
    pool.request().input('id', sql.Int, req.params.id).query('SELECT * FROM VehicleOwnership WHERE OwnershipId = @id'),
    pool.request().query('SELECT PersonId, FirstName + \' \' + LastName AS Name FROM Person ORDER BY LastName'),
    pool.request().query('SELECT VehicleId, Registration FROM Vehicle ORDER BY Registration'),
  ]);
  res.render('vehicleOwnerships/form', { ownership: rec.recordset[0], persons: persons.recordset, vehicles: vehicles.recordset, action: `/vehicle-ownerships/${req.params.id}?_method=PUT`, method: 'POST' });
});

router.post('/', async (req, res) => {
  const { PersonId, VehicleId, OwnedFrom, OwnedTo, IsPrimary } = req.body;
  const safeOwnedFrom = parseDateInput(OwnedFrom, 'Owned From', true);
  const safeOwnedTo = parseDateInput(OwnedTo, 'Owned To');
  const pool = await getPool();
  await pool.request()
    .input('PersonId', sql.Int, PersonId)
    .input('VehicleId', sql.Int, VehicleId)
    .input('OwnedFrom', sql.Date, safeOwnedFrom)
    .input('OwnedTo', sql.Date, safeOwnedTo)
    .input('IsPrimary', sql.Bit, IsPrimary ? 1 : 0)
    .query('INSERT INTO VehicleOwnership (PersonId, VehicleId, OwnedFrom, OwnedTo, IsPrimary) VALUES (@PersonId, @VehicleId, @OwnedFrom, @OwnedTo, @IsPrimary)');
  res.redirect('/vehicle-ownerships');
});

router.put('/:id', async (req, res) => {
  const { PersonId, VehicleId, OwnedFrom, OwnedTo, IsPrimary } = req.body;
  const safeOwnedFrom = parseDateInput(OwnedFrom, 'Owned From', true);
  const safeOwnedTo = parseDateInput(OwnedTo, 'Owned To');
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .input('PersonId', sql.Int, PersonId)
    .input('VehicleId', sql.Int, VehicleId)
    .input('OwnedFrom', sql.Date, safeOwnedFrom)
    .input('OwnedTo', sql.Date, safeOwnedTo)
    .input('IsPrimary', sql.Bit, IsPrimary ? 1 : 0)
    .query('UPDATE VehicleOwnership SET PersonId=@PersonId, VehicleId=@VehicleId, OwnedFrom=@OwnedFrom, OwnedTo=@OwnedTo, IsPrimary=@IsPrimary WHERE OwnershipId=@id');
  res.redirect('/vehicle-ownerships');
});

router.delete('/:id', async (req, res) => {
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .query('DELETE FROM VehicleOwnership WHERE OwnershipId = @id');
  res.redirect('/vehicle-ownerships');
});

module.exports = router;
