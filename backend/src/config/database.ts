import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DataSource } from 'typeorm';

import { env } from './env.js';

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = dirname(currentFile);

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,

  entities: [join(currentDirectory, '../modules/**/*.entity{.ts,.js}')],
  migrations: [join(currentDirectory, '../migrations/*{.ts,.js}')],

  synchronize: false,
  logging: env.NODE_ENV === 'development',
});
