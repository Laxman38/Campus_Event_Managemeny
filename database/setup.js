const fs = require('fs').promises;
const path = require('path');
const { pool } = require('../src/config/database');

async function setupDatabase() {
  try {
    console.log('🚀 Setting up Campus Event Management Database...');

    // 1. locate the schema file
    const schemaPath = path.join(__dirname, 'database_schema.sql');
    const schema = await fs.readFile(schemaPath, 'utf8');

    // 2. split into statements & clean
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(
        s =>
          s.length > 0 &&
          !/^use\s+/i.test(s) &&     // skip USE commands
          !/^delimiter\s+/i.test(s) // skip DELIMITER
      );

    console.log(`📝 Executing ${statements.length} database statements...`);

    // 3. run each with pool.query()
    for (let i = 0; i < statements.length; i++) {
      const sql = statements[i];
      try {
        await pool.query(sql); // query() can handle raw DDL
        console.log(`✅ Statement ${i + 1}/${statements.length} executed successfully`);
      } catch (err) {
        // ignore harmless “already exists” messages
        if (!/already exists/i.test(err.message)) {
          console.error(`❌ Error in statement ${i + 1}: ${err.message}`);
        }
      }
    }

    console.log('🎉 Database setup completed successfully!');
  } catch (err) {
    console.error('❌ Database setup failed:', err);
  } finally {
    await pool.end();
  }
}

// run directly
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };
