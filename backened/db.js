const sql = require('mssql');

const config = {
    user: 'sa',
    password: '123',
    server: '127.0.0.1', // ✅ Using the IP directly is more reliable
    database: 'RozgarDB',
    options: {
        encrypt: false,
        trustServerCertificate: true,
        // ❌ Removed instanceName since we are connecting via Port 1433 directly
    },
    port: 1433
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('✅ Connected to MSSQL - RozgarDB');
        return pool;
    })
    .catch(err => {
        console.log('❌ Database Connection Failed!', err.message); // ✅ Show real error message
    });

module.exports = { sql, poolPromise };
