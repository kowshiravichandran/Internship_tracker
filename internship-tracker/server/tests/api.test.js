import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let db;
before(async () => {
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
});
after(async () => {
  await mongoose.disconnect();
  await db.stop();
});

const url = '/api/applications';

test('create, update, filter and delete', async () => {
  const { body } = await request(app).post(url).send({ company: 'Acme', role: 'Intern' }).expect(201);
  assert.equal(body.status, 'Applied');
  await request(app).put(`${url}/${body._id}`).send({ status: 'Interview' }).expect(200);
  const list = await request(app).get(`${url}?status=Interview&q=acm`).expect(200);
  assert.equal(list.body.length, 1);
  const stats = await request(app).get(`${url}/stats`).expect(200);
  assert.equal(stats.body.Interview, 1);
  await request(app).delete(`${url}/${body._id}`).expect(204);
});

test('rejects invalid input', async () => {
  await request(app).post(url).send({ role: 'Intern' }).expect(400);
  await request(app).post(url).send({ company: 'A', role: 'B', status: 'Nope' }).expect(400);
  await request(app).delete(`${url}/bad-id`).expect(404);
});
