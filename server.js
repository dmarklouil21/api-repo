const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 8000;
const SECRET_KEY = "super_secret_key_for_exam"; 

app.use(cors());
app.use(bodyParser.json());

// --- MOCK DATABASE ---
const DB = {
  users: [], 
  history: [] 
};

// --- SEEDER  ---
const seedUser = () => {
  if (DB.users.length === 0) {
    DB.users.push({
      id: 1,
      email: "test@example.com",
      password: "password123", 
      name: "Test User"
    });
    console.log("User Seeder: Default user created (test@example.com / password123)");
  }
};
seedUser();

// --- ROUTES ---

// LOGIN API
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  
  // Validate credentials from "Database"
  const user = DB.users.find(u => u.email === email && u.password === password);

  if (user) {
    // Generate Token
    const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' });
    return res.json({ token, user: { name: user.name, email: user.email } });
  } else {
    return res.status(401).json({ message: "Invalid credentials" });
  }
});

// HISTORY API
app.get('/api/history', (req, res) => {
  res.json(DB.history);
});

app.post('/api/history', (req, res) => {
  const { ip, city, region } = req.body;
  const newEntry = { id: Date.now(), ip, city, region, date: new Date() };
  DB.history.unshift(newEntry); 
  res.json(newEntry);
});

app.delete('/api/history', (req, res) => {
  const { ids } = req.body; 
  if(ids && ids.length > 0) {
    DB.history = DB.history.filter(item => !ids.includes(item.id));
  }
  res.json({ success: true, remaining: DB.history });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});