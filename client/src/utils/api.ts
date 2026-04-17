import axios from 'axios';
import type { CompileResponse, ParseFramesResponse } from '../types';

const API_BASE = '/api';

// Image API types
export interface UploadedImage {
  name: string;
  size: number;
  path?: string;
  createdAt?: Date;
}

export interface ImageListResponse {
  success: boolean;
  images?: UploadedImage[];
  error?: string;
}

export const api = {
  async compile(latex: string, enabledFrames: number[]): Promise<CompileResponse> {
    try {
      const response = await axios.post(`${API_BASE}/compile`, {
        latex,
        enabledFrames,
      });
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Compilation failed',
      };
    }
  },

  async parseFrames(latex: string): Promise<ParseFramesResponse> {
    try {
      const response = await axios.post(`${API_BASE}/parse-frames`, { latex });
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Parse failed',
      };
    }
  },

  async healthCheck(): Promise<{ status: string }> {
    const response = await axios.get('/health');
    return response.data;
  },

  // Image management APIs
  async uploadImages(files: File[]): Promise<{ success: boolean; images?: UploadedImage[]; count?: number; error?: string }> {
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('images', file);
      });
      const response = await axios.post(`${API_BASE}/images/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Upload failed',
      };
    }
  },

  async uploadImage(file: File): Promise<{ success: boolean; image?: UploadedImage; error?: string }> {
    const result = await this.uploadImages([file]);
    if (result.success && result.images && result.images.length > 0) {
      return { success: true, image: result.images[0] };
    }
    return { success: false, error: result.error || 'Upload failed' };
  },

  async listImages(): Promise<ImageListResponse> {
    try {
      const response = await axios.get(`${API_BASE}/images/list`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to list images',
      };
    }
  },

  getImageUrl(filename: string): string {
    return `${API_BASE}/images/${filename}`;
  },

  async deleteImage(filename: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await axios.delete(`${API_BASE}/images/${filename}`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Delete failed',
      };
    }
  },

  async deleteImages(filenames: string[]): Promise<{ success: boolean; error?: string }> {
    try {
      await Promise.all(filenames.map((filename) => axios.delete(`${API_BASE}/images/${filename}`)));
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Delete failed',
      };
    }
  },

  // Document management APIs
  async saveDocument(id: string | undefined, latex: string, title?: string): Promise<{ success: boolean; document?: { id: string; title: string; latex: string; updatedAt: string }; isNew?: boolean; error?: string }> {
    try {
      const response = await axios.post(`${API_BASE}/document/save`, { id, latex, title });
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Save failed',
      };
    }
  },

  async listDocuments(): Promise<{ success: boolean; documents?: Array<{ id: string; title: string; updatedAt: string }>; error?: string }> {
    try {
      const response = await axios.get(`${API_BASE}/document/list`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to list documents',
      };
    }
  },

  async loadDocument(id: string): Promise<{ success: boolean; document?: { id: string; title: string; latex: string; updatedAt: string }; error?: string }> {
    try {
      const response = await axios.get(`${API_BASE}/document/${id}`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Load failed',
      };
    }
  },

  async getCurrentDocument(): Promise<{ success: boolean; currentDocId?: string; error?: string }> {
    try {
      const response = await axios.get(`${API_BASE}/document/current`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to get current document',
      };
    }
  },

  async deleteDocument(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await axios.delete(`${API_BASE}/document/${id}`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Delete failed',
      };
    }
  },

  // PDF management APIs
  async listPdfs(): Promise<{ success: boolean; pdfs?: Array<{ name: string; size: number; createdAt: Date }>; error?: string }> {
    try {
      const response = await axios.get(`${API_BASE}/pdf/list`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to list PDFs',
      };
    }
  },

  getPdfUrl(filename: string): string {
    return `${API_BASE}/pdf/${filename}`;
  },

  async getLatestPdf(): Promise<{ success: boolean; filename?: string; error?: string }> {
    try {
      const response = await axios.get(`${API_BASE}/pdf/latest`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to get latest PDF',
      };
    }
  },

  async deletePdf(filename: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await axios.delete(`${API_BASE}/pdf/${filename}`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Delete failed',
      };
    }
  },
};
