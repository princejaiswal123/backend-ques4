
const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;
const DB_FILE = 'db.json'

app.use(express.json())
const readDB = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return []
  }
}
const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}
app.post('/books', (req, res) => {
  const { tit, author, year } = req.body;
  if (!tit || !author || !year) {
    return res.status(400).json({ error: 'Missing title, author or year' });
  }
  const books = readDB();
  const newBook = {
    id: books.length ? books[books.length - 1].id + 1 : 1,
    tit,
    author,
    year
  }
  books.push(newBook);
  writeDB(books);
  res.status(201).json(newBook);
})
app.get('/books', (req, res) => {
  const books = readDB();
  res.status(200).json(books);
})
app.get('/books/:id', (req, res) => {
  const books = readDB();
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.status(200).json(book);
})
app.put('/books/:id', (req, res) => {
  const { tit, author, year } = req.body;
  const books = readDB();
  const pos = books.findIndex(b => b.id === parseInt(req.params.id));
  if (pos === -1) return res.status(404).json({ error: 'Book not found' });

  books[pos] = { ...books[pos], tit, author, year };
  writeDB(books);
  res.status(200).json(books[pos])
})
app.delete('/books/:id', (req, res) => {
  const books = readDB();
  const id = parseInt(req.params.id);
  const filBook = books.filter(b => b.id !== id);

  if (books.length === filBook.length) {
    return res.status(404).json({ error: 'Book not found' });
  }

  writeDB(filBook);
  res.status(200).json({ message: 'Book deleted successfully' });
});

app.get('/books/search', (req, res) => {
  const books = readDB();
  const { author, tit } = req.query;

  const filtered = books.filter(book => {
    const matchAuthor = author ? book.author.toLowerCase().includes(author.toLowerCase()) : true;
    const matchTitle = tit ? book.tit.toLowerCase().includes(tit.toLowerCase()) : true;
    return matchAuthor && matchTitle;
  });

  if (filtered.length === 0) {
    return res.status(404).json({ message: 'No books found' });
  }

  res.status(200).json(filtered);
})
app.use((req, res) => {
  res.status(404).json({ error: '404 Not Found' });
})
app.listen(PORT, () => {
  console.log(`Book server running at http://localhost:${PORT}`);
})
