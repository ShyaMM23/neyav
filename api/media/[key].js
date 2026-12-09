// Vercel serverless function:  /api/media/<key>
import { handleMedia } from '../../server/mediaProxy.js';
export default function handler(req, res) {
  return handleMedia(req, res, req.query.key);
}
