const canvas = require('../models/canvasmodel');
require("dotenv").config();
const mongoose = require('mongoose');


const createcanvas = async function (req, res) {
  try {
    const email = req.user.email; 
    const { name } = req.body;
    const createcanvas1 = await canvas.createcanvas(email, name);
    res.status(201).json({ "message": "successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create canvas" });
  }

}
const getcanvas = async function (req, res) {
  try {
    const email = req.user.email;
    const getcanvas = await canvas.getcanvas(email);
    console.log(getcanvas);
    res.status(200).json(getcanvas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch canvases" });
  }

}

const getsharedcanvas = async function (req, res) {
  try {
    const email = req.user.email;
    const getsharedcanvas = await canvas.getsharedcanvas(email);
    res.status(200).json(getsharedcanvas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch shared canvases" });
  }

}
const deletecanvas = async function (req, res) {
  try {
    const email = req.user.email;
    const id = req.body.id;

    const deletecanvas = await canvas.deletecanvas(email, id);
    res.status(200).json({ "message": "deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete canvas" });
  }

}
const updatecanvas = async function (req, res) {
  try {
   // const email = req.user.email;
    const id = req.body.id;
    const elements = req.body.elements;
    const createcanvas1 = await canvas.updatecanvas("gowtham@example.com", id, elements);
    res.status(200).json({ "message": "successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update canvas" });
  }

}
const sharecanvas = async function (req, res) {
  try {
    const email = req.user.email;
    const id = req.body.id;
    const shareemail = req.body.shareemail;

    const createcanvas1 = await canvas.sharecanvas(email, id, shareemail);
    res.status(200).json({ "message": "successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to share canvas" });
  }
}
const getelementcanvas = async function (req, res) {
  try {
    const email = req.user.email;
    const id = req.body.id;

    const createcanvas1 = await canvas.getelementcanvas(email, id);
    res.status(200).json({ "elements": createcanvas1 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch canvas elements" });
  }
}
const iogetcanvaselements = async function (socket) {
  try {
   // const email = socket.handshake.auth.email;
    //const id = socket.handshake.auth.id;
    const getcanvaselements = await canvas.getelementcanvas(socket.handshake.auth.email, socket.handshake.auth.id);
    return getcanvaselements;
  } catch (error) {
    console.error(error);
    throw new Error("Error fetching canvas elements");
  }
}
const getsharedusers = async function (req, res) {
  try {
    const email = req.user.email;
    const id = req.body.id;
    const getsharedcandites = await canvas.getsharedcandites(email, id);
    const shareduser=[];
    console.log(getsharedcandites);
    console.log("xxxx");
   
    res.status(200).json(getsharedcandites);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch shared users" });
  }}

const removeshareduser = async function (req, res) {
  try {
    const email = req.user.email;
    const id = req.body.id;
    const shareemail = req.body.shareemail;
    const deletesharedcanvas = await canvas.removeshareduser(email, id, shareemail);
    res.status(200).json({ "message": "deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to remove shared user" });
  }
}

const isMember = async function (email, roomId) {
  try {
    const isMember = await canvas.isMember(email, roomId);
    return isMember;
  } catch (error) {
    console.error(error);
    throw new Error("Error checking member status");
  }
};

module.exports = {
  createcanvas,
  getcanvas,
  getsharedcanvas,
  deletecanvas,
  updatecanvas,
  sharecanvas,
  getelementcanvas,
  getsharedusers,
  iogetcanvaselements,
  isMember,
  removeshareduser
}