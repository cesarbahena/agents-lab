const request = require('supertest');
const app = require('../index');
const Todo = require('../models/Todo');

describe('Todo API', () => {
  let authToken;

  beforeAll(async () => {
    // Setup test user and get auth token
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      });
    authToken = res.body.token;
  });

  afterEach(async () => {
    await Todo.deleteMany({});
  });

  describe('POST /api/todos', () => {
    it('should create a new todo', async () => {
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Todo',
          description: 'Test Description'
        });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe('Test Todo');
    });

    it('should return 400 if title is missing', async () => {
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          description: 'Test Description'
        });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/todos', () => {
    it('should get all todos', async () => {
      await Todo.create({ title: 'Todo 1' });
      await Todo.create({ title: 'Todo 2' });

      const res = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(2);
    });
  });
});
