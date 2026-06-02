const router = require("express").Router();

const contacts = [];

const REQUIRED_FIELDS = ["firstName", "lastName", "email", "phone", "subject", "message"];

function validate(body) {
  const missing = REQUIRED_FIELDS.filter((f) => !body[f] || String(body[f]).trim() === "");
  return missing;
}

// GET /api/contact — list all submissions
router.get("/", (req, res) => {
  res.json({
    success: true,
    count: contacts.length,
    data: contacts,
  });
});

// POST /api/contact — submit a contact form
router.post("/", (req, res) => {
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

  const submission = {
    id: contacts.length + 1,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    subject: subject.trim(),
    message: message.trim(),
    submittedAt: new Date().toISOString(),
  };

  contacts.push(submission);

  res.status(201).json({
    success: true,
    message: "Contact form submitted successfully.",
    data: submission,
  });
});

module.exports = router;
