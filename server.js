const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("./db");
require("dotenv").config();

const app = express();

// Middlewares
app.use(cors()); // Permite requisições do seu front-end React (Vite)
app.use(express.json()); // Permite ler JSON enviado no body da requisição

// Rota de teste para saber se a API está online
app.get("/api/health", (req, res) => {
  res.json({ status: "API NATE rodando perfeitamente!" });
});

// Rota de Login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  // 1. Validação básica
  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "E-mail e senha são obrigatórios." });
  }

  try {
    // 2. Busca o usuário no banco (Supabase / PostgreSQL)
    const result = await pool.query(
      "SELECT id, name, email, password_hash FROM usuarios WHERE email = $1",
      [email.toLowerCase().trim()],
    );

    const user = result.rows[0];

    // Se não achar o e-mail
    if (!user) {
      return res.status(401).json({ message: "E-mail ou senha inválidos." });
    }

    // 3. Compara a senha digitada com o hash salvo no banco
    const senhaValida = await bcrypt.compare(password, user.password_hash);

    if (!senhaValida) {
      return res.status(401).json({ message: "E-mail ou senha inválidos." });
    }

    // 4. Gera o Token JWT (válido por 8 horas)
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );

    // 5. Retorna no formato exato que seu Login.jsx espera
    return res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Erro no servidor durante o login:", error);
    return res.status(500).json({ message: "Erro interno no servidor." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

// Só roda app.listen se estiver fora da Vercel (no seu PC)
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

// Exporta o app para a Vercel
module.exports = app;
