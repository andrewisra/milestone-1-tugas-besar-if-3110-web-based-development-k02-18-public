import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST ?? 'wbd_db',
  user: process.env.DB_USER ?? 'root',
  password: process.env.DB_PASS ?? 'secret',
  database: process.env.DB_NAME ?? 'wbd',
  waitForConnections: true,
  connectionLimit: 10,
});
 
