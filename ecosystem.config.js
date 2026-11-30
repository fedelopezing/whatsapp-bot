module.exports = {
  apps: [
    {
      name: 'puntocode-whatsapp-bot',
      script: 'dist/main.js',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      wait_ready: true, // Requiere llamar a process.send('ready') en main.ts
      listen_timeout: 10000, // Tiempo máximo de espera para la señal ready
      kill_timeout: 3000,
      max_memory_restart: '800M',

      // Logs relativos para evitar problemas de permisos de escritura de root
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      merge_logs: true,

      env: {
        NODE_ENV: 'production',
        STAGE: 'production',
      },
      env_production: {
        NODE_ENV: 'production',
        STAGE: 'production',
      },
      // Límite de heap de Node ajustado a 1024MB para 1 sola instancia
      node_args: ['--max_old_space_size=1024'],
    },
  ],
};
