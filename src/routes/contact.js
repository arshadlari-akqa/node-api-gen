const router = require("express").Router();
const { pool, mapContactRow } = require("../db");

const REQUIRED_FIELDS = ["firstName", "lastName", "email", "phone", "subject", "message"];

function validate(body) {
  const missing = REQUIRED_FIELDS.filter((f) => !body[f] || String(body[f]).trim() === "");
  return missing;
}

// GET /api/contact — list all submissions
router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, first_name, last_name, email, phone, subject, message, submitted_at
       FROM contacts
       ORDER BY submitted_at DESC`
    );

    const contacts = result.rows.map(mapContactRow);

    res.json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/contact — submit a contact form
router.post("/", async (req, res, next) => {
  try {
    const missing = validate(req.body);
    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Missing or empty required fields: ${missing.join(", ")}`,
          status: 400,
        },
      });
    }

    const { firstName, lastName, email, phone, subject, message } = req.body;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: { message: "Invalid email address", status: 400 },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await pool.query(
      "SELECT id FROM contacts WHERE email = $1",
      [normalizedEmail]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const result = await pool.query(
      `INSERT INTO contacts (first_name, last_name, email, phone, subject, message)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, first_name, last_name, email, phone, subject, message, submitted_at`,
      [
        firstName.trim(),
        lastName.trim(),
        normalizedEmail,
        phone.trim(),
        subject.trim(),
        message.trim(),
      ]
    );

    const submission = mapContactRow(result.rows[0]);

    res.status(201).json({
      success: true,
      message: "Contact form submitted successfully.",
      data: submission,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
