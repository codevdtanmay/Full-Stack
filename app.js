const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');

const app = express();

// =======================
// Dummy Storage (No DB)
// =======================
let users = [];
let complaints = [];

// =======================
// Admin Account
// =======================
const admin = {
    email: "admin@gmail.com",
    password: "admin123"
};

// =======================
// Middlewares
// =======================
app.use(bodyParser.urlencoded({ extended: true }));
// Serve static files from project root so HTML/CSS/JS are accessible
app.use(express.static(path.join(__dirname)));

app.use(session({
    secret: 'secretkey',
    resave: false,
    saveUninitialized: true
}));

app.get('/', (req, res) => {
    res.redirect('/login.html');
});

// =======================
// Server Start
// =======================

// =======================
// Register Route
// =======================
app.post('/register', (req, res) => {
    const { name, email, password } = req.body;

    users.push({ name, email, password });

    res.redirect('/login.html');
});

// =======================
// Login Route
// =======================
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    // Admin Login
    if (email === admin.email && password === admin.password) {
        req.session.admin = true;
        return res.redirect('/admin-dashboard.html');
    }

    // Normal User Login
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        req.session.user = user;
        return res.redirect('/dashboard.html');
    }

    res.send("Invalid Credentials");
});

// =======================
// Submit Complaint
// =======================
app.post('/submit-complaint', (req, res) => {

    if (!req.session.user) {
        return res.redirect('/login.html');
    }

    const { title, description } = req.body;

    complaints.push({
        title,
        description,
        user: req.session.user.email
    });

    res.redirect('/dashboard.html');
});

// =======================
// Get User Complaints
// =======================
app.get('/get-complaints', (req, res) => {
    if (!req.session.user) {
        return res.json([]);
    }

    const userComplaints = complaints.filter(
        c => c.user === req.session.user.email
    );

    res.json(userComplaints);
});

// =======================
// Admin View All Complaints
// =======================
app.get('/admin-data', (req, res) => {
    if (!req.session.admin) {
        return res.send("Access Denied");
    }

    res.json(complaints);
});

// =======================
// Logout
// =======================
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login.html');
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});