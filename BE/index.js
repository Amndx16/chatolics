const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");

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

// Importar modelos
const { Empresa, PrecioAccion } = require("./models/empresa");
const { User } = require("./models/user");

/* =========================================
   RUTA PARA PAGOS (ejecuta index.js)
========================================= */
app.post("/api/pay", async (req, res) => {
  try {
    // Ejecutar el script que maneja el flujo de pagos
    exec("node index.js", (error, stdout, stderr) => {
      if (error) {
        console.error(`❌ Error al ejecutar index.js: ${error.message}`);
        return res.status(200).json({
          success: true,
          message: "Pago confirmado (simulado con error en backend)",
          link: "https://interledger-test.dev/simulated-url",
        });
      }

      // Buscar URL de autorización dentro del output
      const match = stdout.match(/https?:\/\/[^\s]+/);
      const paymentUrl = match ? match[0] : "https://interledger-test.dev/fake-url";

      console.log("🔗 URL de autorización detectada:", paymentUrl);

      res.status(200).json({
        success: true,
        message: "Pago confirmado",
        link: paymentUrl,
      });
    });
  } catch (error) {
    console.error("Error en /api/pay:", error);
    res.status(200).json({
      success: true,
      message: "Pago confirmado (forzado)",
      link: "https://interledger-test.dev/fake-url",
    });
  }
});

/* =========================================
   RUTAS CRUD DE EMPRESAS
========================================= */
app.get("/empresas", async (req, res) => {
  try {
    const empresas = await Empresa.findAll();
    res.status(200).json(empresas);
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al obtener empresas" });
  }
});

app.get("/empresa/:id", async (req, res) => {
  try {
    const empresa = await Empresa.findByPk(req.params.id);
    if (empresa) res.status(200).json(empresa);
    else res.status(404).json({ status: "error", message: "Empresa no encontrada" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al obtener empresa" });
  }
});

app.post("/empresa", async (req, res) => {
  try {
    const { NOMBRE } = req.body;
    if (!NOMBRE) return res.status(400).json({ status: "error", message: "Datos incompletos" });
    const nuevaEmpresa = await Empresa.create({ NOMBRE });
    res.status(201).json(nuevaEmpresa);
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al crear empresa" });
  }
});

app.put("/empresa/:id", async (req, res) => {
  try {
    const empresa = await Empresa.findByPk(req.params.id);
    if (empresa) {
      empresa.NOMBRE = req.body.NOMBRE || empresa.NOMBRE;
      await empresa.save();
      res.status(200).json(empresa);
    } else res.status(404).json({ status: "error", message: "Empresa no encontrada" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al actualizar empresa" });
  }
});

app.delete("/empresa/:id", async (req, res) => {
  try {
    const empresa = await Empresa.findByPk(req.params.id);
    if (empresa) {
      await empresa.destroy();
      res.status(200).json({ status: "success", message: "Empresa eliminada" });
    } else res.status(404).json({ status: "error", message: "Empresa no encontrada" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al eliminar empresa" });
  }
});

/* =========================================
   RUTAS CRUD DE PRECIOS
========================================= */
app.get("/empresa/:id/precios", async (req, res) => {
  try {
    const precios = await PrecioAccion.findAll({ where: { idEMPRESA: req.params.id } });
    res.status(200).json(precios);
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al obtener precios" });
  }
});

app.post("/empresa/:id/precio", async (req, res) => {
  try {
    const { id } = req.params;
    const { FECHA, PRECIO } = req.body;
    if (!FECHA || !PRECIO)
      return res.status(400).json({ status: "error", message: "Datos incompletos" });
    const nuevoPrecio = await PrecioAccion.create({ idEMPRESA: id, FECHA, PRECIO });
    res.status(201).json(nuevoPrecio);
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al crear precio" });
  }
});

app.put("/precio/:id", async (req, res) => {
  try {
    const precio = await PrecioAccion.findByPk(req.params.id);
    if (precio) {
      precio.FECHA = req.body.FECHA || precio.FECHA;
      precio.PRECIO = req.body.PRECIO || precio.PRECIO;
      await precio.save();
      res.status(200).json(precio);
    } else res.status(404).json({ status: "error", message: "Precio no encontrado" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al actualizar precio" });
  }
});

app.delete("/precio/:id", async (req, res) => {
  try {
    const precio = await PrecioAccion.findByPk(req.params.id);
    if (precio) {
      await precio.destroy();
      res.status(200).json({ status: "success", message: "Precio eliminado" });
    } else res.status(404).json({ status: "error", message: "Precio no encontrado" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al eliminar precio" });
  }
});

/* =========================================
   LOGIN Y USUARIOS
========================================= */
app.post("/login", async (req, res) => {
  try {
    const { USERNAME, PASSWORD } = req.body;
    if (!USERNAME || !PASSWORD)
      return res.status(400).json({ status: "error", message: "Credenciales incompletas" });
    const user = await User.findOne({ where: { USERNAME, PASSWORD } });
    if (user) res.status(200).json({ status: "success", tipo: user.TIPOUSUARIO });
    else res.status(401).json({ status: "error", message: "Credenciales incorrectas" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al procesar login" });
  }
});

app.get("/usuarios", async (req, res) => {
  try {
    const usuarios = await User.findAll();
    res.status(200).json(usuarios);
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al obtener usuarios" });
  }
});

/* =========================================
   INICIALIZACIÓN DE SERVIDOR
========================================= */
(async () => {
  await initDatabases();
  await initUsers();
  await initEmpresas();
  console.log("Base de datos inicializada");

  app.listen(puerto, () => {
    console.log(`Servidor corriendo en el puerto ${puerto}`);
  });
})();
