const express = require('express');
const router = express.Router();
const multer = require('multer');

// Set up multer for handling file uploads in memory
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Route to display the homepage
router.get('/', (req, res) => {
  res.render('index', {
    title: 'QuickFind - Search Engine',
  });
});

// Route to handle the file uploads
router.post('/search-by-file', upload.single('uploaded_file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file was uploaded.');
    }

    // A file was successfully uploaded
    console.log('File successfully received on server:', req.file.originalname);
    console.log('File type:', req.file.mimetype);

    let searchQuery = '';
    
    // In the future, you would replace this with a real API call to analyze the file
    if (req.file.mimetype.startsWith('image/')) {
        searchQuery = `search based on uploaded image: ${req.file.originalname}`;
    } else if (req.file.mimetype.startsWith('audio/')) {
        searchQuery = `search based on uploaded audio: ${req.file.originalname}`;
    } else {
        searchQuery = 'Unsupported file type';
    }

    // Redirect to the search results page with the new query
    res.redirect(`/search?q=${encodeURIComponent(searchQuery)}`);
});

module.exports = router;