import { app, initServer } from '../server/index';

export default async (req, res) => {
  // Ensure the app and routes are registered before handling the request
  await initServer();
  app(req, res);
};