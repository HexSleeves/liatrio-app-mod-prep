import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { ZodError, type ZodSchema } from 'zod';
import { AppError } from '../domain/errors.js';
import { SeatingService } from '../domain/seating.service.js';
import {
  availableDeskQuerySchema,
  checkInSchema,
  createDeskSchema,
  employeeSearchQuerySchema,
  listDeskQuerySchema,
  updateDeskSchema,
} from './schemas.js';

function parse<T>(schema: ZodSchema<T>, value: unknown): T {
  return schema.parse(value);
}

export function createApp(service = new SeatingService()) {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.post('/desks', (req, res, next) => {
    try {
      const input = parse(createDeskSchema, req.body);
      res.status(201).json(service.createDesk(input));
    } catch (error) {
      next(error);
    }
  });

  app.get('/desks', (req, res, next) => {
    try {
      const filters = parse(listDeskQuerySchema, req.query);
      res.status(200).json(service.listDesks(filters));
    } catch (error) {
      next(error);
    }
  });

  app.get('/desks/available', (req, res, next) => {
    try {
      const filters = parse(availableDeskQuerySchema, req.query);
      res.status(200).json(service.listAvailableDesks(filters));
    } catch (error) {
      next(error);
    }
  });

  app.get('/desks/:id', (req, res, next) => {
    try {
      res.status(200).json(service.getDesk(req.params.id));
    } catch (error) {
      next(error);
    }
  });

  app.patch('/desks/:id', (req, res, next) => {
    try {
      const input = parse(updateDeskSchema, req.body);
      res.status(200).json(service.updateDesk(req.params.id, input));
    } catch (error) {
      next(error);
    }
  });

  app.delete('/desks/:id', (req, res, next) => {
    try {
      service.deleteDesk(req.params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  app.post('/desks/:id/check-in', (req, res, next) => {
    try {
      const input = parse(checkInSchema, req.body);
      res.status(200).json(service.checkIn(req.params.id, input));
    } catch (error) {
      next(error);
    }
  });

  app.post('/desks/:id/check-out', (req, res, next) => {
    try {
      res.status(200).json(service.checkOut(req.params.id));
    } catch (error) {
      next(error);
    }
  });

  app.get('/employees/:id/desk', (req, res, next) => {
    try {
      res.status(200).json(service.getEmployeeDesk(req.params.id));
    } catch (error) {
      next(error);
    }
  });

  app.get('/employees/search', (req, res, next) => {
    try {
      const { q } = parse(employeeSearchQuerySchema, req.query);
      res.status(200).json(service.searchEmployeesByName(q));
    } catch (error) {
      next(error);
    }
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ code: error.code, message: error.message });
      return;
    }

    if (error instanceof ZodError) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Invalid request.',
        details: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    res.status(500).json({ code: 'INTERNAL_SERVER_ERROR', message: 'Unexpected error.' });
  });

  return app;
}
