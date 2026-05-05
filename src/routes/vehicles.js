const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../db');

router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim();
  const pool = await getPool();
  const result = await pool.request().input('q', sql.NVarChar, `%${q}%`).query(`
    SELECT * FROM Vehicle
    WHERE @q = '%%' OR Registration LIKE @q OR Make LIKE @q OR Model LIKE @q OR Colour LIKE @q OR VIN LIKE @q OR FuelType LIKE @q OR BodyType LIKE @q
    ORDER BY Registration
  `);
  res.render('vehicles/index', { vehicles: result.recordset, q });
});

router.get('/new', (req, res) => res.render('vehicles/form', { vehicle: {}, action: '/vehicles', method: 'POST' }));

router.get('/:id/edit', async (req, res) => {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, req.params.id)
    .query('SELECT * FROM Vehicle WHERE VehicleId = @id');
  res.render('vehicles/form', { vehicle: result.recordset[0], action: `/vehicles/${req.params.id}?_method=PUT`, method: 'POST' });
});

router.post('/', async (req, res) => {
  const { Registration, Make, Model, Year, Colour, VIN, FuelType, BodyType } = req.body;
  const pool = await getPool();
  await pool.request()
    .input('Registration', sql.NVarChar, Registration)
    .input('Make', sql.NVarChar, Make)
    .input('Model', sql.NVarChar, Model)
    .input('Year', sql.SmallInt, Year || null)
    .input('Colour', sql.NVarChar, Colour || null)
    .input('VIN', sql.NVarChar, VIN || null)
    .input('FuelType', sql.NVarChar, FuelType || null)
    .input('BodyType', sql.NVarChar, BodyType || null)
    .query('INSERT INTO Vehicle (Registration, Make, Model, Year, Colour, VIN, FuelType, BodyType) VALUES (@Registration, @Make, @Model, @Year, @Colour, @VIN, @FuelType, @BodyType)');
  res.redirect('/vehicles');
});

router.put('/:id', async (req, res) => {
  const { Registration, Make, Model, Year, Colour, VIN, FuelType, BodyType } = req.body;
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .input('Registration', sql.NVarChar, Registration)
    .input('Make', sql.NVarChar, Make)
    .input('Model', sql.NVarChar, Model)
    .input('Year', sql.SmallInt, Year || null)
    .input('Colour', sql.NVarChar, Colour || null)
    .input('VIN', sql.NVarChar, VIN || null)
    .input('FuelType', sql.NVarChar, FuelType || null)
    .input('BodyType', sql.NVarChar, BodyType || null)
    .query('UPDATE Vehicle SET Registration=@Registration, Make=@Make, Model=@Model, Year=@Year, Colour=@Colour, VIN=@VIN, FuelType=@FuelType, BodyType=@BodyType, UpdatedAt=SYSUTCDATETIME() WHERE VehicleId=@id');
  res.redirect('/vehicles');
});

router.delete('/:id', async (req, res) => {
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .query('DELETE FROM Vehicle WHERE VehicleId = @id');
  res.redirect('/vehicles');
});

module.exports = router;
