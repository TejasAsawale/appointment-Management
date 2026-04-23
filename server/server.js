// const express = require('express');
// const bodyParser = require('body-parser');
// const routesAPI = require('./routes/api');
// // const {connectDB} = require('./config/db');
// require('dotenv').config();

// // Initialize the express app
// const app = express();

// // Middleware
// app.use(express.json());
// app.use(express.urlencoded({extended: true}));

// // Connection to MongoDB
// const mongoDB = require('./config/db');
// mongoDB.connectDB();

// // Routes
// app.use('/api', routesAPI);

// const port = process.env.PORT || 7001;

// // server code
// app.listen(port, ()=> {
//     console.log('App listening on port...', +port);
// });

const express = require('express');
const cors = require('cors'); // 1. Import CORS
const routesAPI = require('./routes/api');
require('dotenv').config();

// Initialize the express app
const app = express();

// Middleware
app.use(cors()); // 2. Enable CORS for all routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connection to MongoDB
const mongoDB = require('./config/db');
mongoDB.connectDB();

// Simple Health Check (Optional - helps for initial testing)
app.get('/', (req, res) => {
    res.send('Appointment System API is running...');
});

// Routes
app.use('/api', routesAPI);

const port = process.env.PORT || 7001;

// Server code
app.listen(port, () => {
    // Note: Removed the '+' before port to avoid accidental math operations in logs
    console.log(`Server is running on port ${port}`);
});