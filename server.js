require('dotenv').config()
const express = require('express')
const { createServer } = require('node:http')
const { Server } = require('socket.io')

const app = express()
const server = createServer(app)
const io = new Server(server)

const port = 3000

const dice = require('./models/dice')
const messages = require('./models/messages')
// Mongoose
const connectionMongoDB = require('./db')
connectionMongoDB()

app.use(express.static('public'))

// Endpoints

app.get('/history', async (req, res) => {
    try {
      // hittar alla rolls och sorterar dem
        const diceHistory = await dice.find().sort({ timeStamp: 1 })
        return res.status(200).json(diceHistory)
    } catch (error) {
        return res.status(500).json({
            error: error.message
        })
    }
})

app.get('/messages', async (req, res) => {
    try {
      // hittar alla meddelanden och sorterar dem
        const messagesHistory = await messages.find().sort({ timeStamp: 1 })
        return res.status(200).json(messagesHistory)
    } catch (error) {
        return res.status(500).json({
            error: error.message
        })
    }
})

io.on('connection', (socket) => {
    console.log(`A client with id ${socket.id} connected to the game!`)
        // tar emot kast från klient
    socket.on('rollDice', async (roll) => {
        try {
          // lagrar och sorterar rolls
            const previousRoll = await dice
                .findOne({ name: roll.name })
                .sort({ timeStamp: -1 })
            // summerar rolls
            let playerSum
            if (previousRoll) {
              // hämtar spelarens senaste total för att summera
                playerSum = previousRoll.total
            } else {
                playerSum = 0
            }
            playerSum += roll.diceRoll

            const loggedRoll = new dice({
                name: roll.name,
                diceRoll: roll.diceRoll,
                total: playerSum
            })
            await loggedRoll.save()

            io.emit(
                'newRoll',
                roll.name + ': Rolled ' + roll.diceRoll + '. Total: ' + playerSum
            )
        } catch (error) {
            console.log("Couldn't save roll", error)
        }
    })

    socket.on('messages', async (data) => {
      // lagrar och sorterar meddelanden
        try {
            io.emit('newMessage', { name: data.name, message: data.message })

            const loggedMessage = new messages({
                message: data.message,
                name: data.name
            })

            await loggedMessage.save()
        } catch (error) {
            console.log("Couldn't save message", error)
        }
    })

    socket.on('disconnect', () => {
        console.log(`Client ${socket.id} disconnected!`)
    })
})

server.listen(port, () => {
    console.log(`Socket.IO server running at http://localhost:${port}/`)
})
