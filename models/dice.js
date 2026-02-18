const mongoose = require('mongoose')

const diceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    diceRoll: { type: Number, required: true, max: 6, min: 1 },
    total: { type: Number, required: true },
    timeStamp: { type: Date, default: Date.now }
})

module.exports = mongoose.model('diceModel', diceSchema)
