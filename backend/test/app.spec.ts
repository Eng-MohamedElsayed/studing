import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';

const { AppModule } = await import('../src/app.module.js');

describe('AppModule', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET / returns the app greeting', async () => {
    const response = await request(app.getHttpServer()).get('/').expect(200);
    console.log(process.env.DATABASE_URL);
    expect(response.text).toBe('Hello World!');
  });
});
