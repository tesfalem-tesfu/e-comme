import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ecommerce',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

const pool = mysql.createPool(dbConfig);

export const db = pool;

export const executeQuery = async (query: string, params?: any[]) => {
  try {
    const [rows] = await pool.execute(query, params);
    return rows;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

export const executeQuerySingle = async (query: string, params?: any[]) => {
  try {
    const [rows] = await pool.execute(query, params);
    const result = rows as any[];
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

export const executeInsert = async (query: string, params?: any[]) => {
  try {
    const [result] = await pool.execute(query, params);
    return { 
      insertId: (result as any).insertId, 
      affectedRows: (result as any).affectedRows 
    };
  } catch (error) {
    console.error('Database insert error:', error);
    throw error;
  }
};

export const beginTransaction = async () => {
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  return connection;
};

export const commitTransaction = async (connection: any) => {
  await connection.commit();
  connection.release();
};

export const rollbackTransaction = async (connection: any) => {
  await connection.rollback();
  connection.release();
};
