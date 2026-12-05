require("dotenv").config();
const express = require("express");
const session = require("express-session");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, "payments.json");
// Render HTTPS support
app.set("trust proxy", 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "change-this-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  })
);
// Website pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});
app.get("/admin.html", (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});
app.get("/business-qr.jpg", (req, res) => {
  res.sendFile(path.join(__dirname, "business-qr.jpg"));
});
// Payment data
function readPayments() {
  try {
    return JSON.parse(fs.readFileSync(DB, "utf8"));
  } catch (error) {
    return [];
  }
}
function savePayments(rows) {
  fs.writeFileSync(DB, JSON.stringify(rows, null, 2));
}
// Admin authentication
function adminOnly(req, res, next) {
  if (!req.session.isAdmin) {
    return res.status(401).json({
      error: "Please log in as admin."
    });
  }
  next();
}
// Submit UTR
app.post("/api/submit-utr", (req, res) => {
  const utr = String(req.body?.utr || "").trim();
if (!/^[A-Za-z0-9-]{8,30}$/.test(utr)) {
    return res.status(400).json({
      error: "Enter a valid UTR (8–30 letters or numbers)."
    });
  }
const rows = readPayments();
const duplicate = rows.find(
    item => item.utr.toLowerCase() === utr.toLowerCase()
  );
if (duplicate) {
    return res.status(409).json({
      error: "This UTR has already been submitted."
    });
  }
const id =
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);
rows.push({
    id,
    utr,
    status: "pending",
    createdAt: new Date().toISOString()
  });
savePayments(rows);
  req.session.submissionId = id;
res.json({
    success: true,
    message: "Payment submitted. Please wait for manual verification."
  });
});
// Check content unlock
app.get("/api/content", (req, res) => {
  const row = readPayments().find(
    item => item.id === req.session.submissionId
  );
if (!row || row.status !== "approved") {
    return res.status(402).json({
      locked: true,
      message: "Payment is awaiting approval."
    });
  }
res.json({ unlocked: true });
});
// Admin login
app.post("/api/admin/login", (req, res) => {
  const password = String(req.body?.password || "");
if (
    !process.env.ADMIN_PASSWORD ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      error: "Incorrect admin password."
    });
  }
req.session.isAdmin = true;
res.json({ success: true });
});
// Admin logout
app.post("/api/admin/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });

require("dotenv").config();

const express = require("express");
const session = require("express-session");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, "payments.json");

// Render HTTPS support
app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "change-this-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  })
);

// Website pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/admin.html", (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});

app.get("/business-qr.jpg", (req, res) => {
  res.sendFile(path.join(__dirname, "business-qr.jpg"));
});

// Payment data
function readPayments() {
  try {
    return JSON.parse(fs.readFileSync(DB, "utf8"));
  } catch (error) {
    return [];
  }
}

function savePayments(rows) {
  fs.writeFileSync(DB, JSON.stringify(rows, null, 2));
}

// Admin authentication
function adminOnly(req, res, next) {
  if (!req.session.isAdmin) {
    return res.status(401).json({
      error: "Please log in as admin."
    });
  }
  next();
}

// Submit UTR
app.post("/api/submit-utr", (req, res) => {
  const utr = String(req.body?.utr || "").trim();

  if (!/^[A-Za-z0-9-]{8,30}$/.test(utr)) {
    return res.status(400).json({
      error: "Enter a valid UTR (8–30 letters or numbers)."
    });
  }

  const rows = readPayments();

  const duplicate = rows.find(
    item => item.utr.toLowerCase() === utr.toLowerCase()
  );

  if (duplicate) {
    return res.status(409).json({
      error: "This UTR has already been submitted."
    });
  }

  const id =
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);

  rows.push({
    id,
    utr,
    status: "pending",
    createdAt: new Date().toISOString()
  });

  savePayments(rows);
  req.session.submissionId = id;

  res.json({
    success: true,
    message: "Payment submitted. Please wait for manual verification."
  });
});

// Check content unlock
app.get("/api/content", (req, res) => {
  const row = readPayments().find(
    item => item.id === req.session.submissionId
  );

  if (!row || row.status !== "approved") {
    return res.status(402).json({
      locked: true,
      message: "Payment is awaiting approval."
    });
  }

  res.json({ unlocked: true });
});

// Admin login
app.post("/api/admin/login", (req, res) => {
  const password = String(req.body?.password || "");

  if (
    !process.env.ADMIN_PASSWORD ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      error: "Incorrect admin password."
    });
  }

  req.session.isAdmin = true;

  res.json({ success: true });
});

// Admin logout
app.post("/api/admin/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

// Admin login status
app.get("/api/admin/status", (req, res) => {
  res.json({
    loggedIn: !!req.session.isAdmin
  });
});

// View payment submissions
app.get("/api/admin/payments", adminOnly, (req, res) => {
  const rows = readPayments().sort(
    (a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
  );

  res.json({
    payments: rows,
    summary: {
      total: rows.length,
      pending: rows.filter(x => x.status === "pending").length,
      approved: rows.filter(x => x.status === "approved").length,
      rejected: rows.filter(x => x.status === "rejected").length,
      approvedAmount:
        rows.filter(x => x.status === "approved").length * 5
    }
  });
});

require("dotenv").config();

const express = require("express");
const session = require("express-session");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, "payments.json");

// Render HTTPS support
app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "change-this-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  })
);

// Website pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/admin.html", (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});

app.get("/business-qr.jpg", (req, res) => {
  res.sendFile(path.join(__dirname, "business-qr.jpg"));
});

// Payment data
function readPayments() {
  try {
    return JSON.parse(fs.readFileSync(DB, "utf8"));
  } catch (error) {
    return [];
  }
}

function savePayments(rows) {
  fs.writeFileSync(DB, JSON.stringify(rows, null, 2));
}

// Admin authentication
function adminOnly(req, res, next) {
  if (!req.session.isAdmin) {
    return res.status(401).json({
      error: "Please log in as admin."
    });
  }
  next();
}

// Submit UTR
app.post("/api/submit-utr", (req, res) => {
  const utr = String(req.body?.utr || "").trim();

  if (!/^[A-Za-z0-9-]{8,30}$/.test(utr)) {
    return res.status(400).json({
      error: "Enter a valid UTR (8–30 letters or numbers)."
    });
  }

  const rows = readPayments();

  const duplicate = rows.find(
    item => item.utr.toLowerCase() === utr.toLowerCase()
  );

  if (duplicate) {
    return res.status(409).json({
      error: "This UTR has already been submitted."
    });
  }

  const id =
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);

  rows.push({
    id,
    utr,
    status: "pending",
    createdAt: new Date().toISOString()
  });

  savePayments(rows);
  req.session.submissionId = id;

  res.json({
    success: true,
    message: "Payment submitted. Please wait for manual verification."
  });
});

// Check content unlock
app.get("/api/content", (req, res) => {
  const row = readPayments().find(
    item => item.id === req.session.submissionId
  );

  if (!row || row.status !== "approved") {
    return res.status(402).json({
      locked: true,
      message: "Payment is awaiting approval."
    });
  }

  res.json({ unlocked: true });
});

// Admin login
app.post("/api/admin/login", (req, res) => {
  const password = String(req.body?.password || "");

  if (
    !process.env.ADMIN_PASSWORD ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      error: "Incorrect admin password."
    });
  }

  req.session.isAdmin = true;

  res.json({ success: true });
});

// Admin logout
app.post("/api/admin/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

// Admin login status
app.get("/api/admin/status", (req, res) => {
  res.json({
    loggedIn: !!req.session.isAdmin
  });
});

// View payment submissions
app.get("/api/admin/payments", adminOnly, (req, res) => {
  const rows = readPayments().sort(
    (a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
  );

  res.json({
    payments: rows,
    summary: {
      total: rows.length,
      pending: rows.filter(x => x.status === "pending").length,
      approved: rows.filter(x => x.status === "approved").length,
      rejected: rows.filter(x => x.status === "rejected").length,
      approvedAmount:
        rows.filter(x => x.status === "approved").length * 5
    }
  });
});

// Approve payment
app.post("/api/admin/approve/:id", adminOnly, (req, res) => {
  const rows = readPayments();
  const row = rows.find(x => x.id === req.params.id);

  if (!row) {
    return res.status(404).json({
      error: "Payment not found."
    });
  }

  row.status = "approved";
  row.approvedAt = new Date().toISOString();

  savePayments(rows);

  res.json({ success: true });
});

// Reject payment
app.post("/api/admin/reject/:id", adminOnly, (req, res) => {
  const rows = readPayments();
  const row = rows.find(x => x.id === req.params.id);

  if (!row) {
    return res.status(404).json({
      error: "Payment not found."
    });
  }

  row.status = "rejected";
  row.rejectedAt = new Date().toISOString();

  savePayments(rows);

  res.json({ success: true });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log("Sangam Traders website running on port " + PORT);
});

