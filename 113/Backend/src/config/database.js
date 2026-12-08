const mongoose = require('mongoose');

const connectToDb = async() => {
  await mongoose.connect(process.env.MONGO_URI).then(()=> {
    console.log('Database is successfully connected!');
  }).catch(err => {
    console.log('Error connecting to the database:', err);
  })
}

module.exports = connectToDb;

