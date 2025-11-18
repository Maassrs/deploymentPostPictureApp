import express from 'express';
import multer from "multer";
import { v4 as uuidv4 } from 'uuid';
import { engine } from 'express-handlebars';
import serverless from 'serverless-http';
import path from 'path';

const app = express();

app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, '../views'));

app.use(express.static(path.join(__dirname, '../public')));
app.use(express.urlencoded({ extended: true }));

const lijst = [];

const storage = multer.memoryStorage(); // gebruik memoryStorage ipv diskStorage
const upload = multer({ storage: storage });

app.get('/', (req, res) => {
    res.render("index", {
        title: "Formulier + lijst",
        lijst
    });
});

app.post('/takeIn', upload.single("foto"), (req, res) => {
    if (!req.file) {
        return res.send("Geen foto geüpload!");
    }

    lijst.push({
        id: uuidv4(),
        naam: req.body.naam,
        beschrijving: req.body.beschrijving,
        foto: req.file.originalname // memoryStorage gebruikt geen disk
    });

    res.redirect("/")
});

app.post('/delete', (req, res) => {
    const id = req.body.id;
    const index = lijst.findIndex(item => item.id === id);
    if (index !== -1) lijst.splice(index, 1);
    res.redirect('/');
});


export const handler = serverless(app);
