import { registerAs } from '@nestjs/config';


export default registerAs('database', () => ({
  port: parseInt(process.env.DB_PORT!),
  user: process.env.DB_USER!,
  password: process.env.DB_PASS!,
  host: process.env.DB_HOST || 'localhost',
  name: process.env.DB_NAME!,
}));
