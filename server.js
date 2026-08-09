require('dotenv').config();
const express = require('express');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const fs = require('fs');

const app = express();
app.use(express.json());

app.post('/speak', async (req, res) => {
  const { text } = req.body;

  const headers = {
    "Accept": "audio/wav",
    "Authorization": `Bearer ${process.env.RIME_API_KEY}`,
    "Content-Type": "application/json"
  };

  const payload = {
    text: text,
    speaker: "celeste",   // try other voices later, see docs.rime.ai/docs/voices
    modelId: "coda"        // "coda" = flagship, "mistv3" = fastest
  };

  const response = await fetch("https://users.rime.ai/v1/rime-tts", {
    method: "POST",
    headers: headers,
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    return res.status(response.status).send(`Rime API error: ${response.status}`);
  }

  res.set('Content-Type', 'audio/wav');
  await pipeline(Readable.fromWeb(response.body), res);
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));