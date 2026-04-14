import { getDb } from './db/database.js';

try {
    const db = getDb();

    // Insert a test student complaint
    const s = db.prepare('SELECT id FROM students LIMIT 1').get();
    if (s) {
        db.prepare('INSERT INTO complaints (user_type, user_id, subject, message) VALUES (?, ?, ?, ?)').run('student', s.id, 'Test Subject', 'Test Message');
        console.log('Inserted student query');
    }

    // Insert a test company complaint
    const c = db.prepare('SELECT id FROM companies LIMIT 1').get();
    if (c) {
        db.prepare('INSERT INTO complaints (user_type, user_id, subject, message) VALUES (?, ?, ?, ?)').run('company', c.id, 'Company Request', 'Change My Name');
        console.log('Inserted company query');
    }

    const queries = db.prepare('SELECT * FROM complaints').all();
    console.log('Total queries in DB:', queries.length);
} catch (err) {
    console.error(err);
}
