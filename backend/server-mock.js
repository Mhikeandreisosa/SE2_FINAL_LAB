require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const apiRoutes = require('./routes/api-mock'); // Using mock!

const app = express();
const PORT = 3001; // use 3001 for mock

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api', apiRoutes);

app.listen(PORT, () => {
  console.log(`Mock server running on ${PORT}`);
});
