const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
require('dotenv').config();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { verifyToken, verifyAdmin } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// Validation Helper
const validateFields = (fields) => {
  for (let key in fields) {
    if (!fields[key] || fields[key].toString().trim() === "") {
      return `${key} is required.`;
    }
  }
  return null;
};

// Auth Routes
app.post('/api/register', async (req, res) => {
  const { fullName, mobileNumber, dob, location, role, email, password } = req.body;
  
  const error = validateFields({ fullName, mobileNumber, dob, location, role, email, password });
  if (error) return res.status(400).json({ error });

  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Invalid email format' });
  if (mobileNumber.length < 10) return res.status(400).json({ error: 'Mobile number must be at least 10 digits' });

  try {
    const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) return res.status(400).json({ error: 'User already exists' });

    // the frontend is sending a pre-hashed password per the requirements
    // but for extra security we hash it again
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const result = await pool.query(
      'INSERT INTO users (full_name, mobile_number, dob, location, role, email, password) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, full_name, role, email',
      [fullName, mobileNumber, dob, location, role, email, hashedPassword]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const userRes = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userRes.rows.length === 0) return res.status(400).json({ error: 'Invalid credentials' });
    const user = userRes.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, user: { id: user.id, fullName: user.full_name, role: user.role, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/upload-profile-pic', upload.single('profilePic'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({ url: `/uploads/${req.file.filename}` });
});

// Admin Routes
app.get('/api/users', verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, full_name, mobile_number, dob, location, role, email FROM users ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/users/:id', verifyAdmin, async (req, res) => {
  const { id } = req.params;
  const { full_name, mobile_number, dob, location, role, email } = req.body;
  try {
    await pool.query(
      'UPDATE users SET full_name = $1, mobile_number = $2, dob = $3, location = $4, role = $5, email = $6 WHERE id = $7',
      [full_name, mobile_number, dob, location, role, email, id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Ecommerce Routes
app.get('/api/items', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM items');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/items', verifyToken, async (req, res) => {
  const { title, description, price, ownerId } = req.body;

  const error = validateFields({ title, description, price, ownerId });
  if (error) return res.status(400).json({ error });
  if (parseFloat(price) <= 0) return res.status(400).json({ error: 'Price must be greater than 0' });

  try {
    const result = await pool.query(
      'INSERT INTO items (title, description, price, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, description, price, ownerId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/cart/:userId', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      'SELECT c.id, c.quantity, i.title, i.price FROM cart c JOIN items i ON c.item_id = i.id WHERE c.user_id = $1',
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/cart', verifyToken, async (req, res) => {
  const { userId, itemId, quantity } = req.body;

  if (!userId || !itemId || !quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Invalid cart data' });
  }

  try {
    // Upsert logic for simplicity
    const existing = await pool.query('SELECT * FROM cart WHERE user_id = $1 AND item_id = $2', [userId, itemId]);
    if (existing.rows.length > 0) {
      await pool.query('UPDATE cart SET quantity = quantity + $1 WHERE id = $2', [quantity, existing.rows[0].id]);
    } else {
      await pool.query('INSERT INTO cart (user_id, item_id, quantity) VALUES ($1, $2, $3)', [userId, itemId, quantity]);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
