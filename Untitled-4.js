const express = require("express");
const Database = require("better-sqlite3");

const app = express();
const db = new Database("comentarios.db");

// Configuración
app.use(express.json());
app.use(express.static("public"));

// Crear tabla si no existe
db.exec(`
    CREATE TABLE IF NOT EXISTS comentarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        texto TEXT NOT NULL,
        fecha DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Obtener comentarios
app.get("/comentarios", (req, res) => {
    const comentarios = db.prepare(`
        SELECT id, texto, fecha
        FROM comentarios
        ORDER BY id DESC
    `).all();

    res.json(comentarios);
});

// Guardar comentarios
app.post("/comentarios", (req, res) => {
    const texto = req.body.texto;

    if (typeof texto !== "string" ||
        texto.trim().length === 0 ||
        texto.length > 1000) {
        return res.status(400).json({
            error: "Comentario no válido"
        });
    }

    const resultado = db.prepare(`
        INSERT INTO comentarios (texto)
        VALUES (?)
    `).run(texto.trim());

    res.status(201).json({
        mensaje: "Comentario publicado",
        id: resultado.lastInsertRowid
    });
});

// Iniciar servidor
app.listen(3000, () => {
    console.log("Servidor funcionando en http://localhost:3000");
});