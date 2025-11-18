
import express from 'express';
import multer from "multer";
import { v4 as uuidv4 } from 'uuid';
import { engine } from 'express-handlebars';

const app = express();

app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', './views');

const lijst = [];

app.use(express.static('public'));

app.use(express.urlencoded({ extended: true }));

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "public/uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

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
        foto: "/uploads/" + req.file.filename
    });
    res.redirect("/")
});

app.post('/delete', (req, res) => {
    const id = req.body.id;

    const index = lijst.findIndex(item => item.id === id);
    if (index !== -1) {
        lijst.splice(index, 1);
    }

    res.redirect('/');
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
