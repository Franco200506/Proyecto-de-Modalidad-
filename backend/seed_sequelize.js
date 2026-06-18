const { Usuario, sequelize } = require('./src/models');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('DB connected');

    let user = await Usuario.findOne({ where: { username: 'admin' } });
    if (!user) {
      user = await Usuario.create({
        username: 'admin',
        password: 'admin123',
        nombre_completo: 'Administrador',
        rol: 'admin'
      });
      console.log('Admin user created via Sequelize');
    } else {
      console.log('Admin user already exists via Sequelize');
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
