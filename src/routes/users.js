const router = require("express").Router();
const { pool, mapUserRow } = require("../db");

const USER_COLUMNS = "id, name, email, role, created_at";

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users ORDER BY id ASC`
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

router.get("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
      [req.params.id]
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

router.post("/", async (req, res, next) => {
  try {
    const { name, email, role = "user" } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: { message: "name and email are required", status: 400 },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
      normalizedEmail,
    ]);

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    const result = await pool.query(
      `INSERT INTO users (name, email, role)
       VALUES ($1, $2, $3)
       RETURNING ${USER_COLUMNS}`,
      [name.trim(), normalizedEmail, role]
    );

    res.status(201).json({ success: true, data: mapUserRow(result.rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const existing = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
      [req.params.id]
    );

    if (existing.rows.length === 0) {
      const err = new Error(`User with id ${req.params.id} not found`);
      err.status = 404;
      return next(err);
    }

    const current = existing.rows[0];
    const name = req.body.name !== undefined ? req.body.name.trim() : current.name;
    const role = req.body.role !== undefined ? req.body.role : current.role;
    const email =
      req.body.email !== undefined
        ? req.body.email.trim().toLowerCase()
        : current.email;

    if (email !== current.email) {
      const duplicate = await pool.query(
        "SELECT id FROM users WHERE email = $1 AND id != $2",
        [email, req.params.id]
      );

      if (duplicate.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: "User with this email already exists",
        });
      }
    }

    const result = await pool.query(
      `UPDATE users SET name = $1, email = $2, role = $3
       WHERE id = $4
       RETURNING ${USER_COLUMNS}`,
      [name, email, role, req.params.id]
    );

    res.json({ success: true, data: mapUserRow(result.rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      `DELETE FROM users WHERE id = $1 RETURNING name`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      const err = new Error(`User with id ${req.params.id} not found`);
      err.status = 404;
      return next(err);
    }

    res.json({
      success: true,
      message: `User '${result.rows[0].name}' deleted`,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
