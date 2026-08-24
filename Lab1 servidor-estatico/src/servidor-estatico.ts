import * as http from "http";
import * as fs from "fs";
import * as path from "path";

import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const servidor = http.createServer((req: any, res: any) => {
    const archivo = path.join(__dirname, "..", "public", "index.html");

    fs.readFile(archivo, (error: any, contenido: any) => {
        if(error){
            res.writeHead(404, { "Content-Type": "text/plain" });
            res.end("Archivo no encontrado");
            return
        }

        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(contenido);

    })
});

servidor.listen(3001, () => console.log("Servidor escuchando en http://localhost:3001"))