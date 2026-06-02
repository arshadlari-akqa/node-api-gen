const app = require("./app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\nServer running on http://localhost:${PORT}`);
  console.log(`  API root : http://localhost:${PORT}/`);
  console.log(`  Health   : http://localhost:${PORT}/api/health`);
});
