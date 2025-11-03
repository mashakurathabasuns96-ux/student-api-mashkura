const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '..', 'data', 'students.json');

// Helpers
async function readStudents() {
  try {
    const content = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    // If file missing or corrupted, throw a clear error
    throw new Error('Failed to read students data: ' + err.message);
  }
}

async function writeStudents(students) {
  await fs.writeFile(DATA_PATH, JSON.stringify(students, null, 2), 'utf8');
}

// GET /api/students
router.get('/', async (req, res) => {
  try {
    const students = await readStudents();
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load students' });
  }
});

// POST /api/students
router.post('/', async (req, res) => {
  try {
    const { name, age, course, year, status } = req.body;

    // Validation
    if (!name || !course || !year) {
      return res.status(400).json({ error: 'name, course and year are required' });
    }
    if (age !== undefined && (typeof age !== 'number' || age <= 0)) {
      return res.status(400).json({ error: 'age must be a number greater than 0' });
    }

    const students = await readStudents();

    const newStudent = {
      id: Date.now(),                     // unique id (timestamp)
      name: String(name).trim(),
      age: age === undefined ? null : Number(age),
      course: String(course).trim(),
      year: String(year).trim(),
      status: status ? String(status).trim() : 'active'
    };

    students.push(newStudent);
    await writeStudents(students);

    res.status(201).json(newStudent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not add student' });
  }
});

// DELETE /api/students/:id
router.delete('/:id', async (req, res) => {
  const idParam = req.params.id;
  const id = Number(idParam);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  try {
    const students = await readStudents();
    const idx = students.findIndex(s => Number(s.id) === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Student not found' });
    }
    students.splice(idx, 1);
    await writeStudents(students);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not delete student' });
  }
});

module.exports = router;
