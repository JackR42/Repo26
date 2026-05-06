const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../db');
const { parseDateTimeLocalInput } = require('../validation');

router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim();
  const pool = await getPool();
  const result = await pool.request().input('q', sql.NVarChar, `%${q}%`).query(`
    SELECT vof.*, v.Registration, o.Title AS OffenceTitle
    FROM VehicleOffence vof
    JOIN Vehicle v ON v.VehicleId = vof.VehicleId
    JOIN Offence o ON o.OffenceId = vof.OffenceId
    WHERE @q = '%%' OR v.Registration LIKE @q OR o.Title LIKE @q OR vof.Location LIKE @q OR vof.Role LIKE @q OR vof.ReportedBy LIKE @q
    ORDER BY vof.IncidentDate DESC
  `);
  res.render('vehicleOffences/index', { vehicleOffences: result.recordset, q });
});

router.get('/new', async (req, res) => {
  const pool = await getPool();
  const [vehicles, offences] = await Promise.all([
    pool.request().query('SELECT VehicleId, Registration FROM Vehicle ORDER BY Registration'),
    pool.request().query('SELECT OffenceId, Title FROM Offence WHERE IsActive = 1 ORDER BY Title'),
  ]);
  res.render('vehicleOffences/form', { vehicleOffence: {}, vehicles: vehicles.recordset, offences: offences.recordset, action: '/vehicle-offences', method: 'POST' });
});

router.get('/:id/edit', async (req, res) => {
  const pool = await getPool();
  const [rec, vehicles, offences] = await Promise.all([
    pool.request().input('id', sql.Int, req.params.id).query('SELECT * FROM VehicleOffence WHERE VehicleOffenceId = @id'),
    pool.request().query('SELECT VehicleId, Registration FROM Vehicle ORDER BY Registration'),
    pool.request().query('SELECT OffenceId, Title FROM Offence WHERE IsActive = 1 ORDER BY Title'),
  ]);
  res.render('vehicleOffences/form', { vehicleOffence: rec.recordset[0], vehicles: vehicles.recordset, offences: offences.recordset, action: `/vehicle-offences/${req.params.id}?_method=PUT`, method: 'POST' });
});

router.post('/', async (req, res) => {
  const { VehicleId, OffenceId, IncidentDate, Location, Role, Notes, ReportedBy } = req.body;
  const safeIncidentDate = parseDateTimeLocalInput(IncidentDate, 'Incident Date', true);
  const pool = await getPool();
  await pool.request()
    .input('VehicleId', sql.Int, VehicleId)
    .input('OffenceId', sql.Int, OffenceId)
    .input('IncidentDate', sql.DateTime2, safeIncidentDate)
    .input('Location', sql.NVarChar, Location || null)
    .input('Role', sql.NVarChar, Role || null)
    .input('Notes', sql.NVarChar, Notes || null)
    .input('ReportedBy', sql.NVarChar, ReportedBy || null)
    .query('INSERT INTO VehicleOffence (VehicleId, OffenceId, IncidentDate, Location, Role, Notes, ReportedBy) VALUES (@VehicleId, @OffenceId, @IncidentDate, @Location, @Role, @Notes, @ReportedBy)');
  res.redirect('/vehicle-offences');
});

router.put('/:id', async (req, res) => {
  const { VehicleId, OffenceId, IncidentDate, Location, Role, Notes, ReportedBy } = req.body;
  const safeIncidentDate = parseDateTimeLocalInput(IncidentDate, 'Incident Date', true);
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .input('VehicleId', sql.Int, VehicleId)
    .input('OffenceId', sql.Int, OffenceId)
    .input('IncidentDate', sql.DateTime2, safeIncidentDate)
    .input('Location', sql.NVarChar, Location || null)
    .input('Role', sql.NVarChar, Role || null)
    .input('Notes', sql.NVarChar, Notes || null)
    .input('ReportedBy', sql.NVarChar, ReportedBy || null)
    .query('UPDATE VehicleOffence SET VehicleId=@VehicleId, OffenceId=@OffenceId, IncidentDate=@IncidentDate, Location=@Location, Role=@Role, Notes=@Notes, ReportedBy=@ReportedBy, UpdatedAt=SYSUTCDATETIME() WHERE VehicleOffenceId=@id');
  res.redirect('/vehicle-offences');
});

router.delete('/:id', async (req, res) => {
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .query('DELETE FROM VehicleOffence WHERE VehicleOffenceId = @id');
  res.redirect('/vehicle-offences');
});

module.exports = router;
