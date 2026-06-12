const router = require("express").Router();
const { pool, mapUserRow } = require("../db");

const REQUIRED_FIELDS = ["firstName", "lastName", "email"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRequired(body) {
  return REQUIRED_FIELDS.filter((f) => !body[f] || String(body[f]).trim() === "");
}

function validateEmail(email) {
  return EMAIL_REGEX.test(email);
}

function parseUserId(rawId) {
  const id = parseInt(rawId, 10);
  if (Number.isNaN(id) || id <= 0) {
    return null;
  }
  return id;
}

// GET /api/users — list all users
router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, first_name, last_name, email, phone, created_at, updated_at
       FROM users
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows.map(mapUserRow),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id — get one user
router.get("/:id", async (req, res, next) => {
  try {
    const id = parseUserId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error: { message: "Invalid user id", status: 400 },
      });
    }

    const result = await pool.query(
      `SELECT id, first_name, last_name, email, phone, created_at, updated_at
       FROM users
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: `User with id ${id} not found`, status: 404 },
      });
    }

    res.json({ success: true, data: mapUserRow(result.rows[0]) });
  } catch (err) {
    next(err);
  }
});

// POST /api/users — create a user
router.post("/", async (req, res, next) => {
  try {
    const missing = validateRequired(req.body);
    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Missing or empty required fields: ${missing.join(", ")}`,
          status: 400,
        },
      });
    }

    const { firstName, lastName, email, phone } = req.body;

    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        error: { message: "Invalid email address", status: 400 },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        error: { message: "Email already in use", status: 409 },
      });
    }

    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, email, phone)
       VALUES ($1, $2, $3, $4)
       RETURNING id, first_name, last_name, email, phone, created_at, updated_at`,
      [
        firstName.trim(),
        lastName.trim(),
        normalizedEmail,
        phone != null && String(phone).trim() !== "" ? String(phone).trim() : null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "User created successfully.",
      data: mapUserRow(result.rows[0]),
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/:id — update a user
router.put("/:id", async (req, res, next) => {
  try {
    const id = parseUserId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error: { message: "Invalid user id", status: 400 },
      });
    }

    const missing = validateRequired(req.body);
    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Missing or empty required fields: ${missing.join(", ")}`,
          status: 400,
        },
      });
    }

    const { firstName, lastName, email, phone } = req.body;

    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        error: { message: "Invalid email address", status: 400 },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const duplicate = await pool.query(
      "SELECT id FROM users WHERE email = $1 AND id != $2",
      [normalizedEmail, id]
    );
    if (duplicate.rows.length > 0) {
      return res.status(409).json({
        success: false,
        error: { message: "Email already in use", status: 409 },
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET first_name = $1, last_name = $2, email = $3, phone = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING id, first_name, last_name, email, phone, created_at, updated_at`,
      [
        firstName.trim(),
        lastName.trim(),
        normalizedEmail,
        phone != null && String(phone).trim() !== "" ? String(phone).trim() : null,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: `User with id ${id} not found`, status: 404 },
      });
    }

    res.json({
      success: true,
      message: "User updated successfully.",
      data: mapUserRow(result.rows[0]),
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/:id — delete a user
router.delete("/:id", async (req, res, next) => {
  try {
    const id = parseUserId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error: { message: "Invalid user id", status: 400 },
      });
    }

    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING first_name, last_name",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: `User with id ${id} not found`, status: 404 },
      });
    }

    const { first_name, last_name } = result.rows[0];
    res.json({
      success: true,
      message: `User '${first_name} ${last_name}' deleted successfully.`,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
