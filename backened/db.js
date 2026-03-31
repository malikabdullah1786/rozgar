const sql = require('mssql');

const config = {
    user: 'sa',
    password: '123',
    server: '127.0.0.1', // ✅ Direct IP
    database: 'RozgarDB',
    options: {
        encrypt: false,
        trustServerCertificate: true,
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
        console.log('❌ Database Connection Failed!', err.message);
    });

module.exports = { sql, poolPromise };