const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username:{
    type: String,
    required: [true, 'Username is required'],
    unique: [true, 'Username must be unique'],
  },
  email:{
    type: String,
    required: [true, 'Email is required'],
    unique: [true, 'Email must be unique'],
  },
  password:{
    type: String,
    required: [true, 'Password is required'],
    select: false, //This means that when we query the database for a user, the password field will not be returned by default. This is a security measure to prevent accidental exposure of passwords.
  }
})

//.pre means "do this first, before something happens." -> "Before a user is saved to the database, run this code first."
//So .pre('save') = "before saving."
userSchema.pre('save', function(next){})

//.post means "do this after something has happened." -> "After a user is saved to the database, run this code."
userSchema.post('save', function(next){})

const userModel = mongoose.model('users', userSchema);

module.exports = userModel;