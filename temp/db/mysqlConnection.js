const mysql = require('mysql');

const getMyConnection = () => {
    const connection = mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'root@123',
        database: 'my_db'
    })

    connection.connect()

    connection.query('SELECT 1 + 1 AS solution', (err, rows, fields) => {
        if (err) throw err

        console.log('The solution is: ', rows[0].solution)
    })

    connection.end()
}

