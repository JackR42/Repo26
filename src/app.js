const dotenv = require('dotenv');
const express = require('express');
const methodOverride = require('method-override');
const path = require('path');

dotenv.config();
if (!process.env.SA_PASSWORD) {
	dotenv.config({ path: path.join(__dirname, '../.devcontainer/.env') });
}

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/offences',           require('./routes/offences'));
app.use('/persons',            require('./routes/persons'));
app.use('/vehicles',           require('./routes/vehicles'));
app.use('/vehicle-ownerships', require('./routes/vehicleOwnerships'));
app.use('/vehicle-offences',   require('./routes/vehicleOffences'));

app.get('/', (req, res) => res.render('index'));

app.use((err, req, res, next) => {
	console.error(err);
	res.status(500).send(`Database error: ${err.message}`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`DB42 Admin running on http://localhost:${PORT}`));
