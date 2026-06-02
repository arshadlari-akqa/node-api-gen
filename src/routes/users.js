const router = require("express").Router();

const users = [
  { id: 1, name: "Alice Johnson", email: "alice@example.com", role: "admin" },
  { id: 2, name: "Bob Smith", email: "bob@example.com", role: "user" },
  { id: 3, name: "Carol White", email: "carol@example.com", role: "user" },
];

router.get("/", (req, res) => {
  res.json({
    success: true,
    count: users.length,
    data: users,
  });
});

router.get("/:id", (req, res, next) => {
  const user = users.find((u) => u.id === parseInt(req.params.id));
  if (!user) {
    const err = new Error(`User with id ${req.params.id} not found`);
    err.status = 404;
    return next(err);
  }
  res.json({ success: true, data: user });
});

router.post("/", (req, res) => {
  const { name, email, role = "user" } = req.body;
  if (!name || !email) {
    return res.status(400).json({
      success: false,
      error: { message: "name and email are required", status: 400 },
    });
  }
  const newUser = { id: users.length + 1, name, email, role };
  users.push(newUser);
  res.status(201).json({ success: true, data: newUser });
});

router.put("/:id", (req, res, next) => {
  const index = users.findIndex((u) => u.id === parseInt(req.params.id));
  if (index === -1) {
    const err = new Error(`User with id ${req.params.id} not found`);
    err.status = 404;
    return next(err);
  }
  users[index] = { ...users[index], ...req.body };
  res.json({ success: true, data: users[index] });
});

router.delete("/:id", (req, res, next) => {
  const index = users.findIndex((u) => u.id === parseInt(req.params.id));
  if (index === -1) {
    const err = new Error(`User with id ${req.params.id} not found`);
    err.status = 404;
    return next(err);
  }
  const deleted = users.splice(index, 1)[0];
  res.json({ success: true, message: `User '${deleted.name}' deleted` });
});

module.exports = router;
