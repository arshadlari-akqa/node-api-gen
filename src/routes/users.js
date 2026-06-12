const router = require("express").Router();
const { pool, mapUserRow } = require("../db");

function isDuplicateEmailError(err) {
  return err.code === "23505";
}

// GET /api/users — list all users
router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, role FROM users ORDER BY id"
    );

    const data = result.rows.map(mapUserRow);

    res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id — get user by id
router.get("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, role FROM users WHERE id = $1",
      [parseInt(req.params.id, 10)]
    );

    if (result.rows.length === 0) {
      const err = new Error(`User with id ${req.params.id} not found`);
      err.status = 404;
      return next(err);
    }

    res.json({ success: true, data: mapUserRow(result.rows[0]) });
  } catch (err) {
    next(err);
  }
});

// POST /api/users — create user
router.post("/", async (req, res, next) => {
  try {
    const { name, email, role = "user" } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: { message: "name and email are required", status: 400 },
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const trimmedName = String(name).trim();

    const result = await pool.query(
      `INSERT INTO users (name, email, role)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role`,
      [trimmedName, normalizedEmail, role]
    );

    res.status(201).json({ success: true, data: mapUserRow(result.rows[0]) });
  } catch (err) {
    if (isDuplicateEmailError(err)) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }
    next(err);
  }
});

// PUT /api/users/:id — update user
router.put("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = await pool.query(
      "SELECT id, name, email, role FROM users WHERE id = $1",
      [id]
    );

    if (existing.rows.length === 0) {
      const err = new Error(`User with id ${req.params.id} not found`);
      err.status = 404;
      return next(err);
    }

    const current = existing.rows[0];
    const { name, email, role } = req.body;
    const updatedName = name !== undefined ? String(name).trim() : current.name;
    const updatedEmail =
      email !== undefined ? String(email).trim().toLowerCase() : current.email;
    const updatedRole = role !== undefined ? role : current.role;

    const result = await pool.query(
      `UPDATE users SET name = $1, email = $2, role = $3
       WHERE id = $4
       RETURNING id, name, email, role`,
      [updatedName, updatedEmail, updatedRole, id]
    );

    res.json({ success: true, data: mapUserRow(result.rows[0]) });
  } catch (err) {
    if (isDuplicateEmailError(err)) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }
    next(err);
  }
});

// DELETE /api/users/:id — delete user
router.delete("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING id, name, email, role",
      [parseInt(req.params.id, 10)]
    );

    if (result.rows.length === 0) {
      const err = new Error(`User with id ${req.params.id} not found`);
      err.status = 404;
      return next(err);
    }

    const deleted = mapUserRow(result.rows[0]);
    res.json({ success: true, message: `User '${deleted.name}' deleted` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
