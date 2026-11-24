import 'reflect-metadata';
import { ConfigModule } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { databaseOptions } from './database-options';

export default ConfigModule.forRoot({ envFilePath: '.env' }).then(
  () => new DataSource(databaseOptions((key) => process.env[key])),
);
