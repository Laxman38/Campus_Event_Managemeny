const { executeQuery, getConnection } = require('../config/database');

class BaseModel {
  constructor(tableName) {
    this.tableName = tableName;
  }

  // Find all records with optional conditions
  async findAll(conditions = '', params = []) {
    const query = `SELECT * FROM ${this.tableName} ${conditions}`;
    return await executeQuery(query, params);
  }

  // Find single record by ID
  async findById(id) {
    const query = `SELECT * FROM ${this.tableName} WHERE ${this.tableName.slice(0, -1)}_id = ?`;
    return await executeQuery(query, [id]);
  }

  // Create new record
  async create(data) {
    const fields = Object.keys(data).join(', ');
    const placeholders = Object.keys(data).map(() => '?').join(', ');
    const values = Object.values(data);

    const query = `INSERT INTO ${this.tableName} (${fields}) VALUES (${placeholders})`;
    return await executeQuery(query, values);
  }

  // Update record by ID
  async update(id, data) {
    const fields = Object.keys(data).map(field => `${field} = ?`).join(', ');
    const values = [...Object.values(data), id];

    const query = `UPDATE ${this.tableName} SET ${fields} WHERE ${this.tableName.slice(0, -1)}_id = ?`;
    return await executeQuery(query, values);
  }

  // Delete record by ID
  async delete(id) {
    const query = `DELETE FROM ${this.tableName} WHERE ${this.tableName.slice(0, -1)}_id = ?`;
    return await executeQuery(query, [id]);
  }

  // Count total records
  async count(conditions = '', params = []) {
    const query = `SELECT COUNT(*) as total FROM ${this.tableName} ${conditions}`;
    return await executeQuery(query, params);
  }
}

module.exports = BaseModel;
