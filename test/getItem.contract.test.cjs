const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const axios = require('axios');
const Controller = require(require('node:path').resolve(
  'src/infrastructure/controllers/MeliController'
));

async function call(outcome) {
  const c = new Controller({ info() {}, error() {} });
  c.itemUseCase.service.tokenUseCase.execute = async () => 'TOKEN';
  const original = axios.get;
  axios.get = async () => {
    if (outcome instanceof Error) throw outcome;
    return { data: outcome };
  };
  const res = {
    code: 200,
    status(n) { this.code = n; return this; },
    json(body) { this.bytes = JSON.stringify(body); return this; }
  };
  try {
    await c.getItem({
      params: { clientId: 'fixture', itemId: 'MLC123' }
    }, res);
    return { status: res.code, body: res.bytes };
  } finally {
    axios.get = original;
  }
}

function upstream(status) {
  return Object.assign(
    new Error(`Request failed with status code ${status}`),
    {
      response: {
        status,
        data: { access_token: 'TOKEN', message: 'RAW_BODY' },
        headers: { authorization: 'TOKEN', 'retry-after': '30' }
      }
    }
  );
}

test('S10b: every upstream 400-599 uses the exact safe contract', async () => {
  for (let status = 400; status <= 599; status++) {
    assert.deepEqual(await call(upstream(status)), {
      status,
      body: JSON.stringify({
        error: 'ml_upstream_error',
        status,
        message: http.STATUS_CODES[status] || 'Mercado Libre request failed'
      })
    });
  }
});

test('S10b: malformed/out-of-range statuses retain the old fallback', async () => {
  for (const status of [399, 600, '404', null, undefined, NaN]) {
    assert.deepEqual(await call(upstream(status)), {
      status: 500,
      body: JSON.stringify({
        error: `Request failed with status code ${status}`
      })
    });
  }
});

test('S10b: network, timeout and empty errors retain exact JSON', async () => {
  for (const message of ['socket hang up', 'timeout of 5000ms exceeded', '']) {
    assert.deepEqual(await call(new Error(message)), {
      status: 500,
      body: JSON.stringify({
        error: message || 'Error obteniendo ítem'
      })
    });
  }
});

test('S10b: successful JSON bytes are untouched', async () => {
  const data = {
    id: 'MLC123', title: 'Imagen ñ 🛒', zero: 0, no: false,
    nil: null, nested: { z: 1, a: 2 }, pictures: []
  };
  assert.deepEqual(await call(data), {
    status: 200,
    body: JSON.stringify(data)
  });
});
