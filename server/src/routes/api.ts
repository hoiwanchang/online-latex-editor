import { Router, Request, Response } from 'express';
import { compileLatex, getFramesInfo, Frame } from '../services/latexCompiler';
import fs from 'fs/promises';
import path from 'path';

const router = Router();

// Storage directory for saved LaTeX documents
const DOCUMENTS_DIR = path.join('/tmp/latex-compiler', 'documents');
const PDFS_DIR = path.join('/tmp/latex-compiler', 'pdfs');
const META_DIR = path.join('/tmp/latex-compiler', 'meta');

// Ensure documents directory exists
async function ensureDocumentsDir() {
  try {
    await fs.mkdir(DOCUMENTS_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create documents directory:', error);
  }
}

// Ensure PDFs directory exists
async function ensurePdfsDir() {
  try {
    await fs.mkdir(PDFS_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create PDFs directory:', error);
  }
}

// Ensure meta directory exists
async function ensureMetaDir() {
  try {
    await fs.mkdir(META_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create meta directory:', error);
  }
}

// Get current document ID
async function getCurrentDocId(): Promise<string | null> {
  try {
    await ensureMetaDir();
    const metaPath = path.join(META_DIR, 'current-document.json');
    const content = await fs.readFile(metaPath, 'utf-8');
    const meta = JSON.parse(content);
    return meta.currentDocId || null;
  } catch {
    return null;
  }
}

// Set current document ID
async function setCurrentDocId(docId: string): Promise<void> {
  await ensureMetaDir();
  const metaPath = path.join(META_DIR, 'current-document.json');
  await fs.writeFile(metaPath, JSON.stringify({ currentDocId: docId }), 'utf-8');
}

// Compile LaTeX and return PDF
router.post('/compile', async (req: Request, res: Response) => {
  try {
    const { latex, enabledFrames }: { latex: string; enabledFrames?: number[] } = req.body;

    if (!latex || typeof latex !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'LaTeX source is required',
      });
    }

    // Check size limit (1MB)
    if (latex.length > 1024 * 1024) {
      return res.status(400).json({
        success: false,
        error: 'LaTeX source too large (max 1MB)',
      });
    }

    const result = await compileLatex({ latex, enabledFrames });

    if (result.success) {
      res.json({
        success: true,
        pdf: result.pdf,
        log: result.log,
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error,
        log: result.log,
      });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
    });
  }
});

// Parse frames from LaTeX source
router.post('/parse-frames', async (req: Request, res: Response) => {
  try {
    const { latex }: { latex: string } = req.body;

    if (!latex || typeof latex !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'LaTeX source is required',
      });
    }

    const frames = getFramesInfo(latex);

    res.json({
      success: true,
      frames,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
    });
  }
});

// Document management routes

// Save document (create or update)
router.post('/document/save', async (req: Request, res: Response) => {
  try {
    await ensureDocumentsDir();
    const { id, latex, title }: { id?: string; latex: string; title?: string } = req.body;

    if (!latex || typeof latex !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'LaTeX source is required',
      });
    }

    // Check size limit (1MB)
    if (latex.length > 1024 * 1024) {
      return res.status(400).json({
        success: false,
        error: 'LaTeX source too large (max 1MB)',
      });
    }

    let docId = id;
    let isNew = false;

    if (docId) {
      // Update existing document
      const docPath = path.join(DOCUMENTS_DIR, `${docId}.json`);
      try {
        await fs.access(docPath);
      } catch {
        return res.status(404).json({
          success: false,
          error: 'Document not found',
        });
      }
    } else {
      // Create new document with unique ID
      isNew = true;
      docId = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }

    const docTitle = title || `Untitled ${new Date().toLocaleString()}`;
    const docPath = path.join(DOCUMENTS_DIR, `${docId}.json`);

    const document = {
      id: docId,
      title: docTitle,
      latex,
      updatedAt: new Date().toISOString(),
    };

    await fs.writeFile(docPath, JSON.stringify(document, null, 2), 'utf-8');

    // Set this as the current active document
    await setCurrentDocId(docId);

    res.json({
      success: true,
      document,
      isNew,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
    });
  }
});

// Get current (active) document ID
router.get('/document/current', async (req: Request, res: Response) => {
  try {
    const currentDocId = await getCurrentDocId();
    res.json({
      success: true,
      currentDocId,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get current document',
    });
  }
});

// List all documents
router.get('/document/list', async (req: Request, res: Response) => {
  try {
    await ensureDocumentsDir();
    const files = await fs.readdir(DOCUMENTS_DIR);
    const documents = [];

    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const content = await fs.readFile(path.join(DOCUMENTS_DIR, file), 'utf-8');
          const doc = JSON.parse(content);
          documents.push({
            id: doc.id,
            title: doc.title,
            updatedAt: doc.updatedAt,
          });
        } catch (err) {
          console.error(`Failed to read document ${file}:`, err);
        }
      }
    }

    // Sort by updated time, newest first
    documents.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    res.json({
      success: true,
      documents,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
    });
  }
});

// Load a specific document
router.get('/document/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const docPath = path.join(DOCUMENTS_DIR, `${id}.json`);

    try {
      const content = await fs.readFile(docPath, 'utf-8');
      const doc = JSON.parse(content);

      res.json({
        success: true,
        document: doc,
      });
    } catch (err) {
      return res.status(404).json({
        success: false,
        error: 'Document not found',
      });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
    });
  }
});

// Delete a document
router.delete('/document/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const docPath = path.join(DOCUMENTS_DIR, `${id}.json`);

    try {
      await fs.unlink(docPath);
      res.json({
        success: true,
      });
    } catch (err) {
      return res.status(404).json({
        success: false,
        error: 'Document not found',
      });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
    });
  }
});

// PDF management routes

// List all PDFs
router.get('/pdf/list', async (req: Request, res: Response) => {
  try {
    await ensurePdfsDir();
    const files = await fs.readdir(PDFS_DIR);

    const pdfs = await Promise.all(
      files
        .filter(file => file.endsWith('.pdf'))
        .map(async (filename) => {
          const filePath = path.join(PDFS_DIR, filename);
          const stats = await fs.stat(filePath);
          return {
            name: filename,
            size: stats.size,
            createdAt: stats.mtime,
          };
        })
    );

    // Sort by creation time, newest first
    pdfs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    res.json({
      success: true,
      pdfs,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to list PDFs',
    });
  }
});

// Get PDF file
router.get('/pdf/:filename', async (req: Request, res: Response) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(PDFS_DIR, filename);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({
        success: false,
        error: 'PDF not found',
      });
    }

    res.sendFile(filePath);
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get PDF',
    });
  }
});

// Get latest PDF
router.get('/pdf/latest', async (req: Request, res: Response) => {
  try {
    await ensurePdfsDir();

    // First check for document.pdf
    const documentPdfPath = path.join(PDFS_DIR, 'document.pdf');
    try {
      await fs.access(documentPdfPath);
      // document.pdf exists, return it
      return res.json({
        success: true,
        filename: 'document.pdf',
      });
    } catch {
      // document.pdf doesn't exist, continue to check other PDFs
    }

    const files = await fs.readdir(PDFS_DIR);
    const pdfFiles = files.filter(file => file.endsWith('.pdf'));

    if (pdfFiles.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No PDFs found',
      });
    }

    // Get file stats to find the latest
    const pdfsWithStats = await Promise.all(
      pdfFiles.map(async (filename) => {
        const filePath = path.join(PDFS_DIR, filename);
        const stats = await fs.stat(filePath);
        return { filename, mtime: stats.mtime };
      })
    );

    // Sort by modification time, newest first
    pdfsWithStats.sort((a, b) => b.mtime.getTime() - a.mtime.getTime());

    const latestPdf = pdfsWithStats[0];

    res.json({
      success: true,
      filename: latestPdf.filename,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get latest PDF',
    });
  }
});

// Delete PDF
router.delete('/pdf/:filename', async (req: Request, res: Response) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(PDFS_DIR, filename);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({
        success: false,
        error: 'PDF not found',
      });
    }

    await fs.unlink(filePath);

    res.json({
      success: true,
      message: 'PDF deleted',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete PDF',
    });
  }
});

export default router;
