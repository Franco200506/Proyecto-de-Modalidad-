require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

// Sincronizar base de datos e iniciar servidor
sequelize.sync({ alter: true })
  .then(() => {
    console.log('✅ Base de datos conectada y modelos sincronizados');
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Error conectando a la base de datos:', err);
  });
