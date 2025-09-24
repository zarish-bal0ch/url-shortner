require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const { nanoid } = require('nanoid');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('Mongo error:', err));

const urlSchema = new mongoose.Schema({
  short: String,
  long: String
});

const URL = mongoose.model('URL', urlSchema);

app.post('/shorten', async (req, res) => {
  const { longUrl } = req.body;
  const shortId = nanoid(6);
  const url = new URL({ short: shortId, long: longUrl });
  await url.save();
  res.json({ shortUrl: `${process.env.BASE_URL}/${shortId}` });
});

app.get('/:shortId', async (req, res) => {
  const record = await URL.findOne({ short: req.params.shortId });
  if (record) {
    return res.redirect(record.long);
  } else {
    return res.status(404).send('Not found');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
