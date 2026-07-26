import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync } from 'fs';
import { extractTextFromImage } from './openai.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, 'uploads');
mkdirSync(uploadDir, { recursive: true });

const upload = multer({ dest: uploadDir });
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/extract-text', upload.any(), async (req, res) => {
    console.log('Received request to extract text from image:', {
        body: req.body,
        files: req.files,
    });

    const uploadedFile = Array.isArray(req.files) ? req.files[0] : undefined;
    const imagePath = uploadedFile ? uploadedFile.path : req.body.imagePath;
    const referenceFormat = String(req.body.format || req.body.referenceFormat || '').trim();

    if (!imagePath) {
        return res.status(400).json({ error: 'Image file or imagePath is required' });
    }

    const timeStart = Date.now();

    try {
        const extractedText = await extractTextFromImage(imagePath, referenceFormat);
        const timeElapsed = Date.now() - timeStart;
        return res.json({
            result: extractedText,
            timeElapsed: timeElapsed + 'ms',
        });
    } catch (error) {
        const timeElapsed = Date.now() - timeStart;
        return res.status(500).json({
            error: error.message,
            timeElapsed: timeElapsed + 'ms',
        });
    }
});

app.listen(3000, () => {
    console.log('Server listening on http://localhost:3000');
});