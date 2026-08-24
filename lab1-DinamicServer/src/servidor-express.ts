import express, { type Request, type Response } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "url";
import fs from "fs/promises";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express()
const PORT = 3000;
const DB_PATH = path.join(__dirname, "./../db/db.json");
const limiter = rateLimit({
    windowMs: 60_0000,
    max: 20,
    message: {
        error: "Demasiadas peticiones.Intenta en 1 minuto"
    }
});

app.use(helmet())
app.use(express.json());
app.use(limiter);

async function leerDB(){
try{
    const data = await fs.readFile(DB_PATH, "utf-8")
    return JSON.parse(data);
}catch(error){
    const inicial = { usuarios: [] };
    await fs.writeFile(DB_PATH, JSON.stringify(inicial, null, 2));
    return inicial;
    }
}

async function escribirDB(data: any){
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

app.get("/usuarios", async(req: Request, res:Response) => {
    const db = await leerDB();
    res.json(db.usuarios);
});

app.get("/usuarios/:id", async (req: Request, res: Response)=> {
    const db = await leerDB();
    const id = Number(req.params.id);
    const usuario = db.usuarioss.find((p:any) => p.id === id);

    if(!usuario){
        return res.status(404).json({error: "Usuario no encontrado"});
    }
    res.json(usuario);
});

app.get("/health", async(req: Request, res: Response) => {
    res.json({
        status: "OK",
        timeStamp: new Date().toISOString()
    })
})

app.post("/usuarios", async(req: Request, res:Response) =>{
    const{nombre, email} = req.body;

    if(!nombre || typeof nombre !== "string" || nombre.trim().length < 2){
        return res.status(400).json({error: "El nombre no debe venir vacio y debe tener mas de 2 caracteres"});
    }if(!nombre || typeof email !== "string" || email.trim().length < 5){
        return res.status(400).json({error: "El email no debe venir vacio y debe tener mas de 5 caracteres"});
    }

    const db = await leerDB();
    const nuevoId = db.usuarios.length > 0
    ? Math.max(...db.usuarios.map((p:any) => p.id)) + 1
    : 1;

    const nuevoUsuario = {
        id: nuevoId,
        nombre: nombre,
        email: email
    }
    db.usuarios.push(nuevoUsuario);
    await escribirDB(db);
    res.status(200).json({
        message: "Usuario agregado exitosamente",
        nuevoUsuario
    })
})

app.listen(PORT, () => {
    console.log("Estoy corriendo en: http://localhost:" +PORT)
})