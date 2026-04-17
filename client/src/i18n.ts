import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // App
      appName: 'LaTeX Document Editor',
      pagesSelected: 'pages selected',
      imagesCount: 'image',
      imagesCountPlural: 'images',
      justSaved: 'Just saved',
      savedTimeAgo: 'Saved {{time}} ago',
      saving: 'Saving...',
      compiling: 'Compiling...',

      // Buttons
      compile: 'Compile',
      exportZip: 'Export ZIP',
      images: 'Images',
      selectAll: 'All',
      deselectAll: 'None',
      insert: 'Insert',
      close: 'Close',
      delete: 'Delete',
      deleteSelected: 'Delete Selected',
      selectAllBtn: 'Select All',
      deselectAllBtn: 'Deselect All',
      saveAs: 'Save As',
      open: 'Open',

      // Control Panel
      pages: 'Pages',
      parsing: 'Parsing...',

      // Latex Editor
      latexSource: 'LaTeX Source',
      characters: 'characters',

      // Frame Selector
      noFrames: 'No frames found. Edit LaTeX to create frames.',
      parsingFrames: 'Parsing frames...',
      line: 'Line',
      untitledFrame: 'Untitled Frame',
      frameNumber: '#{{number}}',

      // Pdf Preview
      compileToPreview: 'Click "Compile" to generate PDF preview',
      compilationError: 'Compilation Error',
      page: 'Page',
      of: '/',
      downloadPdf: 'Download PDF',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',

      // Image Manager
      imageManager: 'Image Manager',
      imageManagerDesc: 'Upload images to use in your LaTeX document',
      chooseFiles: 'Choose image files',
      supportedFormats: 'Supports PNG, JPG, JPEG, GIF, PDF, EPS, SVG (max 10MB per file, multiple files allowed)',
      uploading: 'Uploading {{count}} file...',
      uploadingPlural: 'Uploading {{count}} files...',
      successfullyUploaded: 'Successfully uploaded {{count}} file',
      successfullyUploadedPlural: 'Successfully uploaded {{count}} files',
      noImages: 'No images uploaded yet',
      selectedCount: '{{count}} selected',
      deleteConfirm: 'Delete {{filename}}?',
      deleteSelectedConfirm: 'Delete {{count}} image?',
      deleteSelectedConfirmPlural: 'Delete {{count}} images?',
      copyFilename: 'Copy filename',
      insertIntoLatex: 'Insert into LaTeX',
      deleteImage: 'Delete image',

      // Document List Modal
      loadDocument: 'Open Document',
      noDocuments: 'No documents found',
      confirmDeleteDoc: 'Delete this document?',
      current: 'Current',

      // Save Document Dialog
      saveDocumentAs: 'Save Document As',
      documentTitle: 'Document Title',
      enterDocumentTitle: 'Enter document title',
      cancel: 'Cancel',
      save: 'Save',

      // Status messages
      loadSample: 'Load Sample',
      switchToDark: 'Switch to dark mode',
      switchToLight: 'Switch to light mode',

      // Login
      login: {
        title: 'Welcome Back',
        subtitle: 'Please enter your password to continue',
        passwordLabel: 'Password',
        passwordPlaceholder: 'Enter your password',
        passwordRequired: 'Please enter your password',
        invalidPassword: 'Invalid password',
        loginButton: 'Sign In',
        loggingIn: 'Signing in...',
        footer: 'Secure access to LaTeX Editor',
      },
    },
  },
  zh: {
    translation: {
      // App
      appName: 'LaTeX 文档编辑器',
      pagesSelected: '页已选中',
      imagesCount: '张图片',
      imagesCountPlural: '张图片',
      justSaved: '刚刚保存',
      savedTimeAgo: '{{time}}前保存',
      saving: '保存中...',
      compiling: '编译中...',

      // Buttons
      compile: '编译',
      exportZip: '导出 ZIP',
      images: '图片',
      selectAll: '全选',
      deselectAll: '取消',
      insert: '插入',
      close: '关闭',
      delete: '删除',
      deleteSelected: '删除选中',
      selectAllBtn: '全选',
      deselectAllBtn: '取消全选',
      saveAs: '另存为',
      open: '打开',

      // Control Panel
      pages: '页面',
      parsing: '解析中...',

      // Latex Editor
      latexSource: 'LaTeX 源码',
      characters: '个字符',

      // Frame Selector
      noFrames: '未找到页面。请编辑 LaTeX 创建页面。',
      parsingFrames: '正在解析页面...',
      line: '行',
      untitledFrame: '未命名页面',
      frameNumber: '#{{number}}',

      // Pdf Preview
      compileToPreview: '点击"编译"生成 PDF 预览',
      compilationError: '编译错误',
      page: '第',
      of: '/',
      downloadPdf: '下载 PDF',
      zoomIn: '放大',
      zoomOut: '缩小',

      // Image Manager
      imageManager: '图片管理器',
      imageManagerDesc: '上传图片以在 LaTeX 文档中使用',
      chooseFiles: '选择图片文件',
      supportedFormats: '支持 PNG, JPG, JPEG, GIF, PDF, EPS, SVG 格式（每个文件最大 10MB，支持多文件上传）',
      uploading: '正在上传 {{count}} 个文件...',
      uploadingPlural: '正在上传 {{count}} 个文件...',
      successfullyUploaded: '成功上传 {{count}} 个文件',
      successfullyUploadedPlural: '成功上传 {{count}} 个文件',
      noImages: '暂无上传的图片',
      selectedCount: '已选中 {{count}} 个',
      deleteConfirm: '删除 {{filename}}？',
      deleteSelectedConfirm: '删除 {{count}} 张图片？',
      deleteSelectedConfirmPlural: '删除 {{count}} 张图片？',
      copyFilename: '复制文件名',
      insertIntoLatex: '插入到 LaTeX',
      deleteImage: '删除图片',

      // Document List Modal
      loadDocument: '打开文档',
      noDocuments: '暂无文档',
      confirmDeleteDoc: '确定删除此文档？',
      current: '当前',

      // Save Document Dialog
      saveDocumentAs: '文档另存为',
      documentTitle: '文档标题',
      enterDocumentTitle: '请输入文档标题',
      cancel: '取消',
      save: '保存',

      // Status messages
      loadSample: '加载示例',
      switchToDark: '切换到暗色模式',
      switchToLight: '切换到亮色模式',

      // Login
      login: {
        title: '欢迎回来',
        subtitle: '请输入密码以继续',
        passwordLabel: '密码',
        passwordPlaceholder: '请输入密码',
        passwordRequired: '请输入密码',
        invalidPassword: '密码错误',
        loginButton: '登录',
        loggingIn: '登录中...',
        footer: '安全访问 LaTeX 编辑器',
      },
    },
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: navigator.language.startsWith('zh') ? 'zh' : 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
