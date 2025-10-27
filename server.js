const http = require('http');
const fs = require('fs').promises;
const { createReadStream } = require('fs');
const path = require('path');
const PORT = 3000;
const estensioni = {
    ".html": [{ "Content-Type": "text/html" }, "./html/"],
    ".css": [{ "Content-Type": "text/css" }, "./css/"],
    ".js": [{ "Content-Type": "text/javascript" }, "./js/"],
    ".jpg": [{ "Content-Type": "image/jpeg" }, "./img/"],
    ".png": [{ "Content-Type": "image/png" }, "./img/"],
    ".jpeg": [{ "Content-Type": "image/jpeg" }, "./img/"],
    ".mp4": [{ "Content-Type": "video/mp4" }, "./media/"]
};
const discardedExtensions = {
    ".ico": true, 
    ".json": true
};

function requestHandler(request, response) {
    const url = request.url;
    load(path.basename(url), response);
    
}



async function load(url, response) {
    if (url == "") url = "index.html";
    estensione = path.extname(url);
    if (estensione == ""){
        estensione = ".html";
        url = url + estensione;
    };
    info = estensioni[estensione];

    if (info) {
        response.writeHead(200, { 'Content-Type': info[0]['Content-Type'] });
        const filePath = path.join(__dirname, info[1], url);
        const readStream = createReadStream(filePath);

        readStream.on('error', function (error) {

            console.error('Errore nella lettura del file: ' + error.code + ' - ' + error.message);

            if (error.code === 'ENOENT') {
                page404(response);
            } else {
                response.writeHead(500, { 'Content-Type': 'text/plain' });
                response.end('Errore interno del server');
            }

        });
        // Pipe dello stream verso la risposta
        readStream.pipe(response);
        

    } else if (discardedExtensions[estensione]) {
        console.log("Richiesta scartata per url: " + url);
        response.writeHead(204);
        response.end();
    } else {
        
        console.log("Errore 415, estensione non supportata: " + url);
        page415(url, response);
    }

}
async function page404(response) {
    const data = await fs.readFile(`./404.html`, 'utf8');
    response.writeHead(404, { 'Content-Type': 'text/html' });
    response.end(data);
}

async function page415(url, response) {
    response.writeHead(415, { 'Content-Type': 'text/plain' });
    response.end(`415 - Unsupported Media Type: ${path.extname(url)}`);
}

const server = http.createServer(requestHandler);

server.listen(PORT, () => {
    console.log("Server in ascolto sulla porta " +  PORT);
});