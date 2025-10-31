const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

function read() {
	try {
		const raw = fs.readFileSync(DATA_FILE, 'utf8');
		return JSON.parse(raw);
	} catch (e) {
		return { users: [], periods: [] };
	}
}

function write(db) {
	fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

function ensure() {
	const d = read();
	if (!d.users) d.users = [];
	if (!d.periods) d.periods = [];
	write(d);
}

function createUser(email, password_hash) {
	const db = read();
	const id = db.users.length ? (db.users[db.users.length-1].id + 1) : 1;
	const user = { id, email, password_hash, settings: {}, created_at: Date.now() };
	db.users.push(user);
	write(db);
	return id;
}

function getUserByEmail(email) {
	const db = read();
	return db.users.find(u => u.email === email) || null;
}

function getUserById(id) {
	const db = read();
	return db.users.find(u => u.id === id) || null;
}

function addPeriod(user_id, start_date, length, notes, symptoms) {
	const db = read();
	const id = db.periods.length ? (db.periods[db.periods.length-1].id + 1) : 1;
	const p = { id, user_id, start_date, length, notes, symptoms, created_at: Date.now() };
	db.periods.push(p);
	write(db);
	return id;
}

function getPeriodsByUser(user_id) {
	const db = read();
	return db.periods.filter(p => p.user_id === user_id).sort((a,b)=> a.start_date.localeCompare(b.start_date));
}

function deletePeriodByIdAndUser(id, user_id) {
	const db = read();
	const before = db.periods.length;
	db.periods = db.periods.filter(p => !(p.id == id && p.user_id == user_id));
	write(db);
	return before - db.periods.length;
}

function getAllUsersSummary() {
	const db = read();
	return db.users.map(u => ({ id: u.id, email: u.email }));
}

module.exports = {
	ensure, read, write,
	createUser, getUserByEmail, getUserById,
	addPeriod, getPeriodsByUser, deletePeriodByIdAndUser,
	getAllUsersSummary
};
