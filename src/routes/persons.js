const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../db');
const { parseDateInput } = require('../validation');

router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim();
  const pool = await getPool();
  const result = await pool.request().input('q', sql.NVarChar, `%${q}%`).query(`
    SELECT * FROM Person
    WHERE @q = '%%' OR FirstName LIKE @q OR LastName LIKE @q OR NationalIdNo LIKE @q OR Email LIKE @q OR Phone LIKE @q OR Address LIKE @q
    ORDER BY LastName, FirstName
  `);
  res.render('persons/index', { persons: result.recordset, q });
});

router.get('/new', (req, res) => res.render('persons/form', { person: {}, action: '/persons', method: 'POST' }));

router.get('/:id/edit', async (req, res) => {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, req.params.id)
    .query('SELECT * FROM Person WHERE PersonId = @id');
  res.render('persons/form', { person: result.recordset[0], action: `/persons/${req.params.id}?_method=PUT`, method: 'POST' });
});

router.post('/', async (req, res) => {
  const { FirstName, LastName, DateOfBirth, Gender, NationalIdNo, Email, Phone, Address } = req.body;
  const safeDateOfBirth = parseDateInput(DateOfBirth, 'Date of Birth');
  const pool = await getPool();
  await pool.request()
    .input('FirstName', sql.NVarChar, FirstName)
    .input('LastName', sql.NVarChar, LastName)
    .input('DateOfBirth', sql.Date, safeDateOfBirth)
    .input('Gender', sql.NVarChar, Gender || null)
    .input('NationalIdNo', sql.NVarChar, NationalIdNo || null)
    .input('Email', sql.NVarChar, Email || null)
    .input('Phone', sql.NVarChar, Phone || null)
    .input('Address', sql.NVarChar, Address || null)
    .query('INSERT INTO Person (FirstName, LastName, DateOfBirth, Gender, NationalIdNo, Email, Phone, Address) VALUES (@FirstName, @LastName, @DateOfBirth, @Gender, @NationalIdNo, @Email, @Phone, @Address)');
  res.redirect('/persons');
});

router.put('/:id', async (req, res) => {
  const { FirstName, LastName, DateOfBirth, Gender, NationalIdNo, Email, Phone, Address } = req.body;
  const safeDateOfBirth = parseDateInput(DateOfBirth, 'Date of Birth');
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .input('FirstName', sql.NVarChar, FirstName)
    .input('LastName', sql.NVarChar, LastName)
    .input('DateOfBirth', sql.Date, safeDateOfBirth)
    .input('Gender', sql.NVarChar, Gender || null)
    .input('NationalIdNo', sql.NVarChar, NationalIdNo || null)
    .input('Email', sql.NVarChar, Email || null)
    .input('Phone', sql.NVarChar, Phone || null)
    .input('Address', sql.NVarChar, Address || null)
    .query('UPDATE Person SET FirstName=@FirstName, LastName=@LastName, DateOfBirth=@DateOfBirth, Gender=@Gender, NationalIdNo=@NationalIdNo, Email=@Email, Phone=@Phone, Address=@Address, UpdatedAt=SYSUTCDATETIME() WHERE PersonId=@id');
  res.redirect('/persons');
});

router.delete('/:id', async (req, res) => {
  const pool = await getPool();
  await pool.request()
    .input('id', sql.Int, req.params.id)
    .query('DELETE FROM Person WHERE PersonId = @id');
  res.redirect('/persons');
});

module.exports = router;
