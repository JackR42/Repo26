const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../db');

router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim();
  const pool = await getPool();
  const request = pool.request().input('q', sql.NVarChar, `%${q}%`);
  const result = await request.query(`
    SELECT * FROM Offence
    WHERE @q = '%%' OR Code LIKE @q OR Title LIKE @q OR Category LIKE @q OR Severity LIKE @q
    ORDER BY OffenceId
  `);
  res.render('offences/index', { offences: result.recordset, q });
});

router.get('/new', (req, res) => res.render('offences/form', { offence: {}, action: '/offences', method: 'POST' }));

router.get('/:id/edit', async (req, res) => {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, req.params.id)
    .query('SELECT * FROM Offence WHERE OffenceId = @id');
  res.render('offences/form', { offence: result.recordset[0], action: `/offences/${req.params.id}?_method=PUT`, method: 'POST' });
});

router.post('/', async (req, res) => {
  const { Code, Title, Description, Category, Severity, MaxSentence, IsActive } = req.body;
  const pool = await getPool();
  await pool.request()
    .input('Code', sql.NVarChar, Code)
    .input('Title', sql.NVarChar, Title)
    .input('Description', sql.NVarChar, Description || null)
    .input('Category', sql.NVarChar, Category || null)
    .input('Severity', sql.NVarChar, Severity || null)
    .input('MaxSentence', sql.NVarChar, MaxSentence || null)
    .input('IsActive', sql.Bit, IsActive ? 1 : 0)
    .query('INSERT INTO Offence (Code, Title, Description, Category, Severity, MaxSentence, IsActive) VALUES (@Code, @Title, @Description, @Category, @Severity, @MaxSentence, @IsActive)');
  res.redirect('/offences');
});

router.put('/:id', async (req, res) => {
  const { Code, Title, Description, Category, Severity, MaxSentence, IsActive } = req.body;
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .input('Code', sql.NVarChar, Code)
    .input('Title', sql.NVarChar, Title)
    .input('Description', sql.NVarChar, Description || null)
    .input('Category', sql.NVarChar, Category || null)
    .input('Severity', sql.NVarChar, Severity || null)
    .input('MaxSentence', sql.NVarChar, MaxSentence || null)
    .input('IsActive', sql.Bit, IsActive ? 1 : 0)
    .query('UPDATE Offence SET Code=@Code, Title=@Title, Description=@Description, Category=@Category, Severity=@Severity, MaxSentence=@MaxSentence, IsActive=@IsActive, UpdatedAt=SYSUTCDATETIME() WHERE OffenceId=@id');
  res.redirect('/offences');
});

router.delete('/:id', async (req, res) => {
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .query('DELETE FROM Offence WHERE OffenceId = @id');
  res.redirect('/offences');
});

module.exports = router;
