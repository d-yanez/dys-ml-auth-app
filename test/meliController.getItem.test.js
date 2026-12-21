const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const axios = require('axios');
const MeliController = require('../src/infrastructure/controllers/MeliController');

function makeLogger() {
  return {
    info() {},
    error() {},
  };
}

function makeResponse() {
  return {
    statusCode: undefined,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

function makeController() {
  const controller = new MeliController(makeLogger());
  controller.itemUseCase.service.tokenUseCase.execute = async () => 'ml-access-token';
  return controller;
}

async function callGetItem(controller) {
  const req = { params: { clientId: 'app-1', itemId: 'MLC123' } };
  const res = makeResponse();
  await controller.getItem(req, res);
  return { status: res.statusCode || 200, body: res.body };
}

function upstreamError(status) {
  const err = new Error(`Request failed with status code ${status}`);
  err.response = {
    status,
    data: {
      message: 'UPSTREAM_BODY_SENTINEL',
      access_token: 'ML_SECRET_TOKEN',
    },
    headers: {
      authorization: 'Bearer ML_SECRET_TOKEN',
      'x-upstream-secret': 'HEADER_SENTINEL',
    },
  };
  return err;
}

test('getItem propagates upstream HTTP status with a safe JSON body', async (t) => {
  const originalGet = axios.get;
  t.after(() => {
    axios.get = originalGet;
  });

  for (const status of [404, 429, 403, 500]) {
    await t.test(`status ${status}`, async () => {
      axios.get = async () => {
        throw upstreamError(status);
      };

      const { status: actualStatus, body } = await callGetItem(makeController());

      assert.equal(actualStatus, status);
      assert.deepEqual(body, {
        error: 'ml_upstream_error',
        status,
        message: http.STATUS_CODES[status],
      });
      const serialized = JSON.stringify(body);
      for (const leaked of [
        'UPSTREAM_BODY_SENTINEL',
        'ML_SECRET_TOKEN',
        'HEADER_SENTINEL',
      ]) {
        assert.equal(serialized.includes(leaked), false, `must not leak ${leaked}`);
      }
    });
  }
});

test('getItem keeps the current 500 fallback when there is no upstream response', async (t) => {
  const originalGet = axios.get;
  t.after(() => {
    axios.get = originalGet;
  });
  axios.get = async () => {
    throw new Error('Network Error');
  };

  const { status, body } = await callGetItem(makeController());

  assert.equal(status, 500);
  assert.deepEqual(body, { error: 'Network Error' });
});

test('getItem keeps the success response unchanged', async (t) => {
  const originalGet = axios.get;
  t.after(() => {
    axios.get = originalGet;
  });
  const payload = {
    id: 'MLC123',
    title: 'Test item',
    price: 1234,
    nested: { a: 1 },
  };
  axios.get = async () => ({ data: payload });

  const { status, body } = await callGetItem(makeController());

  assert.equal(status, 200);
  assert.deepEqual(body, payload);
  assert.equal(JSON.stringify(body), JSON.stringify(payload));
});
