const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

const booksFilePath = path.join(__dirname, 'books.json');


app.use(express.json());

// Helper function to read books from the file
function readBooksFromFile() {
  try {
    const data = fs.readFileSync(booksFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Helper function to write books to the file
function writeBooksToFile(books) {
  fs.writeFileSync(booksFilePath, JSON.stringify(books, null, 2), 'utf8');
}

// GET /books - Return all books
app.get('/books', (req, res) => {
  const books = readBooksFromFile();
  res.json(books);
});

// GET /books/available - Return only available books
app.get('/books/available', (req, res) => {
  const books = readBooksFromFile();
  const availableBooks = books.filter(book => book.available);
  res.json(availableBooks);
});

// POST /books - Add a new book
app.post('/books', (req, res) => {
  const { title, author, available } = req.body;
  
  if (!title || !author || typeof available !== 'boolean') {
    return res.status(400).json({ error: 'Title, author, and availability are required.' });
  }

  const books = readBooksFromFile();
  const newBook = {
    id: books.length ? books[books.length - 1].id + 1 : 1,
    title,
    author,
    available,
  };

  books.push(newBook);
  writeBooksToFile(books);

  res.status(201).json(newBook);
});

// PUT /books/:id - Update a book's details
app.put('/books/:id', (req, res) => {
  const { id } = req.params;
  const { title, author, available } = req.body;
  
  if (!title && !author && typeof available !== 'boolean') {
    return res.status(400).json({ error: 'At least one field (title, author, or availability) is required to update.' });
  }

  const books = readBooksFromFile();
  const book = books.find(book => book.id === parseInt(id));

  if (!book) {
    return res.status(404).json({ error: 'Book not found.' });
  }

  // Update the book fields
  if (title) book.title = title;
  if (author) book.author = author;
  if (typeof available === 'boolean') book.available = available;

  writeBooksToFile(books);

  res.json(book);
});

// DELETE /books/:id - Delete a book by ID
app.delete('/books/:id', (req, res) => {
  const { id } = req.params;

  const books = readBooksFromFile();
  const bookIndex = books.findIndex(book => book.id === parseInt(id));

  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Book not found.' });
  }

  books.splice(bookIndex, 1);
  writeBooksToFile(books);

  res.status(204).end();
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
