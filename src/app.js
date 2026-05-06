const dotenv = require('dotenv');
const express = require('express');
const methodOverride = require('method-override');
const path = require('path');

dotenv.config();
if (!process.env.SA_PASSWORD) {
	dotenv.config({ path: path.join(__dirname, '../.devcontainer/.env') });
}

const app = express();
app.disable('view cache');

app.use((req, res, next) => {
	res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
	res.set('Pragma', 'no-cache');
	res.set('Expires', '0');
	next();
});

function toDate(value) {
	if (!value) return null;
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

function toLocalIso(date) {
	return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString();
}

function formatBuildDateTime(value) {
	const date = toDate(value);
	if (!date) return '';

	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	const year = date.getFullYear();
	const month = months[date.getMonth()];
	const day = String(date.getDate()).padStart(2, '0');
	const hour = String(date.getHours()).padStart(2, '0');
	const minute = String(date.getMinutes()).padStart(2, '0');

	return `${year}-${month}-${day} ${hour}:${minute}`;
}

app.locals.formatDateInput = (value) => {
	const date = toDate(value);
	return date ? toLocalIso(date).slice(0, 10) : '';
};

app.locals.formatDateTimeLocalInput = (value) => {
	const date = toDate(value);
	return date ? toLocalIso(date).slice(0, 16) : '';
};

app.locals.buildDateTime = process.env.BUILD_DATETIME || new Date().toISOString();
app.locals.formatBuildDateTime = formatBuildDateTime;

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
	const status = err.status || 500;
	const label = status === 400 ? 'Validation error' : 'Database error';
	res.status(status).send(`${label}: ${err.message}`);
});

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => console.log(`DB42 Admin running on http://localhost:${PORT}`));
