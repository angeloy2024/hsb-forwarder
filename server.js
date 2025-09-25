const express = require('express');
const axios = require('axios');
const morgan = require('morgan');

const app = express();
app.use(morgan('dev'));
app.use(express.json({ type: ['application/json', 'application/fhir+json'], limit: '2mb' }));

const HAPI_BASE = process.env.HAPI_BASE || 'http://localhost:8080/fhir';

app.use('/hsb/fhir', async (req, res) => {
  try {
    const forwardPath = req.originalUrl.replace(/^\/hsb\/fhir/, '') || '/';
    const url = `${HAPI_BASE}${forwardPath}`;

    console.log(`HSB => ${req.method} ${url}`);

    const payload = req.body;

    const hapiResp = await axios({
      method: req.method,
      url,
      data: payload,
      headers: {
        'content-type': req.headers['content-type'] || 'application/fhir+json'
      },
      validateStatus: () => true
    });

    res.status(hapiResp.status);
    res.send(hapiResp.data);
  } catch (err) {
    console.error('HSB error:', err.message || err);
    res.status(500).json({ error: 'HSB forwarding error', details: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`HSB forwarder listening on ${PORT}`));