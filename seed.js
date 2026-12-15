const bcrypt = require("bcryptjs");
const pool = require("./db");

async function criarUsuarioInicial() {
  try {
    const name = "Assessoria NATE";
    const email = "nate@educar.rn.gov.br";
    const senhaPlana = "123456";

    // Criptografa a senha antes de salvar no banco
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(senhaPlana, salt);

    const query = `
      INSERT INTO usuarios (name, email, password_hash)
      VALUES ($1, $2, $3)
      ON CONFLICT (email) DO NOTHING
      RETURNING id, name, email;
    `;

    const result = await pool.query(query, [name, email, passwordHash]);

    if (result.rows.length > 0) {
      console.log("Usuário criado com sucesso:", result.rows[0]);
    } else {
      console.log("O usuário já existe no banco.");
    }
  } catch (error) {
    console.error("Erro ao criar usuário:", error);
  } finally {
    pool.end();
  }
}

criarUsuarioInicial();
