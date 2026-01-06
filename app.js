const express = require("express");
const http = require("http");

const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
totalPlayers={

}

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
 console.log("player connected ",socket.id);
 socket.on("name",({name})=>{

 
totalPlayers[socket.id]={
  x:Math.floor(Math.random()*500),
  y:Math.floor(Math.random()*800),
  name:name
}
io.emit("player-connected",totalPlayers[socket.id].name);
 })
socket.on("requestplayers",()=>{
io.emit("showPlayers", totalPlayers);
})

socket.on("playerpositions",({xcord,ycord,direction,moving})=>{

if(totalPlayers[socket.id]){
  totalPlayers[socket.id].x=xcord;
   totalPlayers[socket.id].y=ycord;
    totalPlayers[socket.id].direction=direction,
     totalPlayers[socket.id].moving=moving,
socket.broadcast.emit("playermoved",{xcord:xcord,ycord:ycord,idmoved:socket.id,direction:direction,moving:moving});
}})
setInterval(() => {
  const ids = Object.keys(totalPlayers);

  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {

      const a = totalPlayers[ids[i]];
      const b = totalPlayers[ids[j]];

      const distance = Math.hypot(a.x - b.x, a.y - b.y);

      if (distance < 60) {
        io.to(ids[i]).emit("chat", ids[j]);
      
        io.to(ids[j]).emit("chat", ids[i]);
        
      } 
      else{
   io.to(ids[i]).emit("far",ids[j]);
        io.to(ids[j]).emit("far",ids[i]);
      }
    }
  }
}, 200); 


socket.on("message",(msg)=>{




  io.emit("messagereceived",({msg:msg,playername:totalPlayers[socket.id].name}));
  
})



  socket.on("disconnect", () => {

    if(totalPlayers[socket.id]){
   io.emit("ondisconnect",totalPlayers[socket.id].name)
    }
delete totalPlayers[socket.id];
    console.log("Player disconnected:", socket.id);
   
   io.emit("showPlayers",totalPlayers)
 

  });
});
app.get("/",(req,res)=>{
    res.send("hello");
})
server.listen(3000, () => {
  console.log("Server running on port 3000");
});




