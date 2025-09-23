const express = require("express");
const cors = require("cors");
const { initDatabases } = require("./config/database");
const { initUsers } = require("./models/user");
const { initEmpresas } = require("./models/empresa");

const app = express();
const puerto = 9999;

app.use(express.json());
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Importar rutas de pagos
const paymentsRoutes = require("./routes/payments.routes");
app.use("/api/payments", paymentsRoutes);

(async () => {
  await initDatabases();
  await initUsers();
  await initEmpresas();
  console.log("Base de datos inicializada");

  app.listen(puerto, () => {
    console.log(`Servidor corriendo en el puerto ${puerto}`);
  });
})();
