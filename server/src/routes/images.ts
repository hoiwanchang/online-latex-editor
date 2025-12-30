import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';

const router = Router();

// Images storage directory
const IMAGES_DIR = path.join('/tmp/latex-compiler', 'images');

// Ensure images directory exists
async function ensureImagesDir() {
  try {
    await fs.mkdir(IMAGES_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create images directory:', error);
  }
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    await ensureImagesDir();
    cb(null, IMAGES_DIR);
  },
  filename: (req, file, cb) => {
    // Keep original filename
    cb(null, file.originalname);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit per file
  fileFilter: (req, file, cb) => {
    // Allow common image formats including SVG
    const allowedTypes = /\.(png|jpg|jpeg|gif|pdf|eps|svg)$/i;
    if (allowedTypes.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PNG, JPG, JPEG, GIF, PDF, EPS, SVG are allowed.'));
    }
  },
});

// Upload image(s) - support both single and multiple files
router.post('/upload', upload.array('images', 20), async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No files uploaded',
      });
    }

    const uploadedImages = files.map((file) => ({
      name: file.originalname,
      size: file.size,
      path: file.filename,
    }));

    res.json({
      success: true,
      images: uploadedImages,
      count: uploadedImages.length,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Upload failed',
    });
  }
});

// List all images
router.get('/list', async (req: Request, res: Response) => {
  try {
    await ensureImagesDir();
    const files = await fs.readdir(IMAGES_DIR);

    // Filter out hidden files and .gitkeep
    const imageFiles = files.filter((filename) => {
      // Skip hidden files (starting with .)
      if (filename.startsWith('.')) {
        return false;
      }
      // Skip .gitkeep explicitly
      if (filename === '.gitkeep') {
        return false;
      }
      return true;
    });

    const images = await Promise.all(
      imageFiles.map(async (filename) => {
        const filePath = path.join(IMAGES_DIR, filename);
        const stats = await fs.stat(filePath);
        return {
          name: filename,
          size: stats.size,
          createdAt: stats.mtime,
        };
      })
    );

    // Sort by name
    images.sort((a, b) => a.name.localeCompare(b.name));

    res.json({
      success: true,
      images,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to list images',
    });
  }
});

// Get image file
router.get('/:filename', async (req: Request, res: Response) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(IMAGES_DIR, filename);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({
        success: false,
        error: 'Image not found',
      });
    }

    res.sendFile(filePath);
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get image',
    });
  }
});

// Delete image
router.delete('/:filename', async (req: Request, res: Response) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(IMAGES_DIR, filename);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({
        success: false,
        error: 'Image not found',
      });
    }

    await fs.unlink(filePath);

    res.json({
      success: true,
      message: 'Image deleted',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete image',
    });
  }
});

export default router;
