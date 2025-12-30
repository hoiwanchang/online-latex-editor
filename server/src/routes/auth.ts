import { Router, Request, Response } from 'express';

const router = Router();

// Get password from environment variable
const AUTH_PASSWORD = process.env.AUTH_PASSWORD || '';

// Login endpoint
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { password }: { password: string } = req.body;

    // If no password is configured, allow access
    if (!AUTH_PASSWORD) {
      return res.json({
        success: true,
        message: 'No authentication configured',
      });
    }

    // Check password
    if (password === AUTH_PASSWORD) {
      return res.json({
        success: true,
        message: 'Login successful',
      });
    }

    return res.status(401).json({
      success: false,
      error: 'Invalid password',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
    });
  }
});

// Check auth status
router.get('/status', async (req: Request, res: Response) => {
  res.json({
    enabled: !!AUTH_PASSWORD,
  });
});

export default router;
