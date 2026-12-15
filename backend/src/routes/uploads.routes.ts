import { Router } from 'express';
import { authenticate, AppError } from '../middleware/authenticate.js';
import { publicStorageUrl } from '../config/supabase.js';

export const uploadsRouter = Router();

const ALLOWED_BUCKETS = new Set([
  'avatars',
  'course-thumbnails',
  'community-assets',
  'course-media',
  'chat-attachments',
  'assignment-submissions'
]);

uploadsRouter.post('/signed-url', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const bucket = String(req.body?.bucket ?? '');
    const fileName = String(req.body?.fileName ?? 'file').replace(/[^a-zA-Z0-9._-]/g, '_');

    if (!ALLOWED_BUCKETS.has(bucket)) {
      throw new AppError('Unsupported storage bucket', 400, 'INVALID_BUCKET');
    }

    const objectPath = `${user.id}/${Date.now()}_${fileName}`;
    const { data, error } = await user.db.storage.from(bucket).createSignedUploadUrl(objectPath);

    if (error || !data) {
      throw new AppError(error?.message || 'Could not create signed upload URL', 400, 'UPLOAD_URL_FAILED');
    }

    res.json({
      data: {
        bucket,
        path: objectPath,
        signedUrl: data.signedUrl,
        token: data.token,
        publicUrl: ['avatars', 'course-thumbnails', 'community-assets'].includes(bucket)
          ? publicStorageUrl(bucket, objectPath)
          : null
      }
    });
  } catch (err) {
    next(err);
  }
});
