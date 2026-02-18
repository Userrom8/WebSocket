import WebSocket, { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080 });

const generateMessage = (username) => {
  const msg = {
    username: username,
    data: "this is being sent from server to " + username,
  };
  return msg;
};

const genEachInterval = (interval) => {
  const joinedClients = [...wss.clients].filter((c) => c.username);

  if (joinedClients.length === 0) {
    setTimeout(() => genEachInterval(interval), interval);
    return;
  }

  const indx = Math.floor(Math.random() * joinedClients.length);

  const msg = generateMessage(joinedClients[indx].username);

  wss.clients.forEach((client) => {
    if (client.readyState != WebSocket.OPEN) return;

    if (client.username === msg.username) client.send(msg.data);
    else client.send(`No message for ${client.username}`);
  });

  setTimeout(() => genEachInterval(interval), interval);
};

wss.on("connection", function connection(ws) {
  ws.on("error", console.error);

  ws.on("message", function message(data) {
    const msg = JSON.parse(data);
    if (msg.type === "join") {
      console.log(`UserName : ${msg.username}`);
      ws.username = msg.username;
    }
  });
});

function updateNumberOfClients(interval) {
  console.log(wss.clients.size);
  setTimeout(() => updateNumberOfClients(interval), interval);
}

genEachInterval(5000);
updateNumberOfClients(5000);

// CLIENT CODE
// const socket = new WebSocket("ws://localhost:8080");

// socket.addEventListener('open', function connected(){
//      console.log('connected');
//     //let count = 1;
//     function recLoop() {
//         socket.send(
//             JSON.stringify({
//                 type: 'join',
//                 username: 'userrom'
//             })
//             //'from tab-1'
//         );
//         //console.log("sent message - %d", count++);
//         //setTimeout(recLoop, 1000);
//     }
//     recLoop();
// });

// socket.onmessage = (msg) => {
//     console.log(msg.data);
// }
