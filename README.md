# LaTeX Document Editor

A modern web-based LaTeX editor with frame selection support for Beamer presentations, featuring real-time preview, image management, and optional authentication.

![Features](https://img.shields.io/badge/Features-Authentication-blue)
![Features](https://img.shields.io/badge/Features-PDF_Persistence-green)
![Features](https://img.shields.io/badge/Features-Image_Management-orange)
![Language](https://img.shields.io/badge/Language-React--TypeScript-red)

## ✨ Features

- **🔐 Optional Authentication**: Password protection via environment variable
- **📝 LaTeX Code Editor**: Syntax-highlighted editor powered by Monaco Editor
- **🎯 Frame Detection**: Automatically detects `\begin{frame}` and `\end{frame}` blocks
- **🦓 Zebra Stripe Background**: Different frame blocks have alternating background colors
- **💬 Comment Highlighting**: LaTeX comments (`%`) are highlighted with prominent colors
- **✅ Selective Compilation**: Choose which frames to include in the final PDF
- **🖼️ Image Management**: Upload, manage, and insert images into LaTeX documents
- **👁️ Native PDF Preview**: Browser-based PDF viewing with full Chinese font support
- **💾 Data Persistence**: Auto-save documents, PDFs, and images to local storage
- **🌍 Bilingual Interface**: Support for English and Chinese

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS
- **Backend**: Express + TypeScript
- **Code Editor**: Monaco Editor
- **PDF Rendering**: Native browser viewer (via iframe)
- **LaTeX Compiler**: XeLaTeX (requires TeX Live)
- **Deployment**: Docker + nginx
- **Internationalization**: react-i18next

## 🚀 Quick Start with Docker

### Default Mode (No Authentication)

```bash
docker-compose up -d
```

Access the application at **http://localhost:2387**

### With Password Protection

To enable password protection:

1. Create a `.env` file in the project root:
```bash
echo "AUTH_PASSWORD=your_secure_password" > .env
```

2. Start the service:
```bash
docker-compose up -d
```

3. Access http://localhost:2387 and enter your password

### Using Environment Variable

```bash
export AUTH_PASSWORD=your_secure_password
docker-compose up -d
```

**Note**: If `AUTH_PASSWORD` is not set or empty, authentication is disabled and the app opens directly.

### Development Mode (Separate Frontend & Backend)

```bash
docker-compose -f docker-compose.dev.yml up
```

- Frontend: http://localhost:2387
- Backend: http://localhost:2389

### Manual Build

```bash
docker build -t latex-editor .
docker run -p 2387:80 latex-editor
```

## 💻 Local Development

### Prerequisites

- Node.js (v22 or higher)
- TeX Live (with XeLaTeX)
- On Debian/Ubuntu: `sudo apt install texlive texlive-xetex texlive-lang-chinese`

### Installation

```bash
npm run install:all
```

### Development

Start both frontend and backend:
```bash
npm run dev
```

Or separately:
```bash
# Backend (port 2389)
npm run dev:server

# Frontend (port 2387)
npm run dev:client
```

Open http://localhost:2387 in your browser.

### Production Build

```bash
npm run build:client
npm start
```

## 📁 Project Structure

```
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── ControlPanel.tsx
│   │   │   ├── FrameSelector.tsx
│   │   │   ├── LatexEditor.tsx
│   │   │   ├── PdfPreview.tsx
│   │   │   ├── ImageManager.tsx
│   │   │   └── LoginPage.tsx
│   │   ├── contexts/         # React contexts
│   │   │   ├── AuthContext.tsx
│   │   │   └── ThemeContext.tsx
│   │   ├── hooks/            # Custom hooks
│   │   │   ├── usePdfCompiler.ts
│   │   │   └── useLatexParser.ts
│   │   ├── utils/            # Utility functions
│   │   │   └── api.ts
│   │   ├── types/            # TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   └── package.json
├── server/                   # Express backend
│   ├── src/
│   │   ├── index.ts          # Server entry point
│   │   ├── routes/           # API routes
│   │   │   ├── api.ts        # Compile & parse endpoints
│   │   │   ├── images.ts     # Image management
│   │   │   ├── auth.ts       # Authentication
│   │   │   └── documents.ts  # Document management
│   │   └── services/         # Business logic
│   │       └── latexCompiler.ts
│   ├── Dockerfile
│   └── package.json
├── data/                     # Persistent data (auto-created)
│   ├── documents/            # Saved LaTeX documents
│   ├── pdfs/                 # Generated PDF files
│   └── images/               # Uploaded images
├── docker-compose.yml        # Production compose
├── docker-compose.dev.yml    # Development compose
├── Dockerfile                # Multi-stage build
├── nginx.conf                # nginx configuration
├── .env.example              # Environment variables example
└── README.md
```

## 🔌 API Endpoints

### Compilation
- `POST /api/compile` - Compile LaTeX to PDF with frame selection
- `POST /api/parse-frames` - Parse frames from LaTeX source

### Document Management
- `POST /api/document/save` - Save or update a document
- `GET /api/document/list` - List all saved documents
- `GET /api/document/:id` - Load a specific document
- `DELETE /api/document/:id` - Delete a document

### PDF Management
- `GET /api/pdf/list` - List all generated PDFs
- `GET /api/pdf/latest` - Get the latest PDF filename
- `GET /api/pdf/:filename` - Download a specific PDF
- `DELETE /api/pdf/:filename` - Delete a PDF

### Image Management
- `POST /api/images/upload` - Upload image(s) (max 10MB per file, multiple files supported)
- `GET /api/images/list` - List all uploaded images
- `GET /api/images/:filename` - Get image file
- `DELETE /api/images/:filename` - Delete an image

### Authentication
- `POST /api/auth/login` - Login with password
- `GET /api/auth/status` - Check if authentication is enabled

### Health Check
- `GET /health` - Health check endpoint

## 📖 Usage Guide

### 1. Edit LaTeX Code
Paste or edit LaTeX code in the Monaco editor. The editor features:
- Syntax highlighting
- Line numbers
- Zebra stripe frame backgrounds
- Comment highlighting with amber background

### 2. Frame Detection
Frames are automatically detected in the left sidebar:
- Each `\begin{frame}...\end{frame}` block is shown
- Frames have zebra stripe colors (blue, green, amber, purple, pink)
- Check/uncheck frames to control which pages are included

### 3. Image Management
1. Click the **"Images"** button to open the image manager
2. Upload images (PNG, JPG, JPEG, GIF, PDF, EPS, SVG supported)
3. Click **"Insert"** on an image to insert it at cursor position:
   ```latex
   \includegraphics{filename.jpg}
   ```

### 4. Compile & Preview
1. Click **"Compile"** to generate the PDF
2. The preview shows on the right side using native browser PDF viewer
3. Download the PDF using the **"Download PDF"** button

### 5. Auto-Save
Documents are automatically saved as you type:
- Saved to `data/documents/` directory
- Recent document is loaded on page refresh
- Documents persist across container restarts

## 🎨 Features Detail

### Zebra Stripe Frame Background
Each `\begin{frame}...\end{frame}` block has a unique background color:
- Frame 1: Light blue (`#dbeafe`)
- Frame 2: Light green (`#dcfce7`)
- Frame 3: Light amber (`#fef3c7`)
- Frame 4: Light purple (`#f3e8ff`)
- Frame 5: Light pink (`#fce7f3`)
- And cycles through...

### Comment Highlighting
Lines starting with `%` have:
- Yellow/amber background (`#fef3c7`)
- Dark brown text (`#78350f`)
- Italic styling
- Bold line numbers

### Chinese Font Support
The application includes full Chinese font support:
- Uses XeLaTeX compiler with `ctex` package
- Pre-installed CJK fonts (Noto, WenQuanYi)
- Native browser PDF viewer ensures proper rendering

### Data Persistence
All data is automatically persisted to the `./data/` directory:
- **LaTeX Documents**: Auto-saved with timestamp
- **PDF Files**: Every compilation is saved
- **Images**: Uploaded files are stored permanently

## 🔒 Authentication

### Setting Password

**Method 1: Environment Variable**
```bash
export AUTH_PASSWORD=your_secure_password
docker-compose up -d
```

**Method 2: .env File**
```bash
# Create .env file
cat > .env << EOF
AUTH_PASSWORD=your_secure_password
EOF

docker-compose up -d
```

### How It Works
- Password is configured via `AUTH_PASSWORD` environment variable
- If not set or empty, authentication is **disabled** (default)
- Login session expires after 24 hours
- Stored in browser localStorage

### Security Notes
- Password is transmitted via HTTPS in production (configure nginx)
- Session is stored locally, not on server
- For production, use strong passwords and consider reverse proxy with SSL

## 🌍 Internationalization

The application supports English and Chinese:
- Language is auto-detected from browser
- Toggle language using the language button in the UI
- All interface elements are translated

## 🐳 Docker Volumes

The following volumes are mounted for data persistence:

```yaml
volumes:
  - ./data/documents:/tmp/latex-compiler/documents
  - ./data/pdfs:/tmp/latex-compiler/pdfs
  - ./data/images:/tmp/latex-compiler/images
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `AUTH_PASSWORD` | Password for authentication (empty = disabled) | `""` |
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Backend server port | `2389` |

### Nginx Configuration

The application uses nginx as a reverse proxy:
- Serves frontend static files
- Proxies API requests to backend
- Handles gzip compression

## 📝 Example LaTeX

```latex
\documentclass[aspectratio=43]{beamer}
\usepackage{ctex}
\usepackage{graphicx}

\title{我的演示文稿}
\author{作者姓名}
\date{\today}

\begin{document}

% Title page
\frame{\titlepage}

% Page 1
\begin{frame}
\frametitle{第一页}
在此处编辑您的 LaTeX 内容。

\begin{itemize}
\item 要点 1
\item 要点 2
\item 要点 3
\end{itemize}
\end{frame}

% Page 2
\begin{frame}
\frametitle{第二页}
支持中文和数学公式：
\[ E = mc^2 \]
\end{frame}

\end{document}
```

## 🐛 Troubleshooting

### Chinese Characters Not Showing
- Ensure you're using `\usepackage{ctex}` in your LaTeX document
- Use XeLaTeX compiler (default in this app)
- Check browser console for font loading errors

### PDF Not Generating
- Check LaTeX syntax errors in the log panel
- Ensure all required packages are installed
- Verify image files are uploaded before using `\includegraphics`

### Authentication Issues
- Clear browser localStorage to reset session
- Verify `AUTH_PASSWORD` is set correctly in environment
- Check API status: `curl http://localhost:2387/api/auth/status`

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**LaTeX Document Editor** - A modern, web-based LaTeX editing experience 🚀
