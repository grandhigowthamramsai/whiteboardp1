const express = require('express');
const cors = require('cors');
const connecttodatabase=require('./db');
const { createServer } = require('node:http');
const { initializeYjsWebSocket } = require('./yjs-socket');
require("dotenv").config();
const jwt = require('jsonwebtoken');
const postroute=require('./routes/postroutes');
const userroute=require('./routes/userroutes');
const canvasroute=require('./routes/canvasroutes');
const authchecker = require('./middleware/authmiddleware');
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);


connecttodatabase();

const app = express();
const server = createServer(app);
initializeYjsWebSocket(server);


app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({
  extended: true,
  limit: "50mb",
}));

app.use(cors()); 
app.use('/apiuser',userroute);

app.use(authchecker);

console.log("server is running on port 8000");

app.use('/apipost',postroute);
app.use('/apicanvas',canvasroute);


server.listen(8000, () => console.log('Example app is listening on port 8000.'));
