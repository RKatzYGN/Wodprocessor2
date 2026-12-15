import React, { useState, useEffect, useRef } from 'react';
import {
  FileText, Plus, Trash2, Printer,
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  FolderOpen, Check, Palette, Highlighter, Clock, LogOut, Key, Mail,
  FileCode, PanelTop, PanelBottom, List, HardDrive, BookOpen, Upload,
  X, Columns, Shield, User, Undo, Presentation, Type, Image as ImageIcon,
  Play, ChevronLeft, ChevronRight, Search
} from 'lucide-react';
import mammoth from 'mammoth';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject
} from 'firebase/storage';

// ----------------------------------------------------------------------
// Firebase Configuration
// ----------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyBwURdUU69kkRQTIXUimC-ICc5jE4W3E-w",
  authDomain: "simple-word-processor-2.firebaseapp.com",
  projectId: "simple-word-processor-2",
  storageBucket: "simple-word-processor-2.firebasestorage.app",
  messagingSenderId: "188052684856",
  appId: "1:188052684856:web:fd1901b30527abf61ea6cd"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// ----------------------------------------------------------------------
// Instant Built-in Classroom Clipart (Offline Fallback & Quick Picks)
// ----------------------------------------------------------------------
const CARTOON_CLIPART = [
  {
    id: 'sun',
    name: 'Happy Sun',
    tags: 'sun weather space summer sky nature warm yellow',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="24" fill="#FACC15" stroke="#CA8A04" stroke-width="3"/><g stroke="#FACC15" stroke-width="5" stroke-linecap="round"><line x1="50" y1="8" x2="50" y2="18"/><line x1="50" y1="82" x2="50" y2="92"/><line x1="8" y1="50" x2="18" y2="50"/><line x1="82" y1="50" x2="92" y2="50"/><line x1="20" y1="20" x2="27" y2="27"/><line x1="73" y1="73" x2="80" y2="80"/><line x1="80" y1="20" x2="73" y2="27"/><line x1="27" y1="73" x2="20" y2="80"/></g><circle cx="42" cy="46" r="3" fill="#1E293B"/><circle cx="58" cy="46" r="3" fill="#1E293B"/><path d="M41 56 Q50 64 59 56" stroke="#1E293B" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
  },
  {
    id: 'rocket',
    name: 'Space Rocket',
    tags: 'rocket space science ship stars moon fly',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 10 C35 30 35 60 35 72 L65 72 C65 60 65 30 50 10 Z" fill="#F8FAFC" stroke="#334155" stroke-width="3"/><path d="M50 10 C42 22 40 30 40 30 L60 30 C60 30 58 22 50 10 Z" fill="#EF4444"/><polygon points="35,55 20,75 35,72" fill="#EF4444" stroke="#334155" stroke-width="2"/><polygon points="65,55 80,75 65,72" fill="#EF4444" stroke="#334155" stroke-width="2"/><circle cx="50" cy="46" r="9" fill="#38BDF8" stroke="#334155" stroke-width="3"/><path d="M42 72 L50 92 L58 72 Z" fill="#F97316"/></svg>`
  },
  {
    id: 'earth',
    name: 'Planet Earth',
    tags: 'earth globe world geography planet map nature',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="38" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3"/><path d="M30 25 Q45 30 42 45 Q35 55 25 50 Z" fill="#22C55E"/><path d="M58 22 Q75 28 72 48 Q65 65 55 60 Q50 45 58 22 Z" fill="#22C55E"/><path d="M38 68 Q52 65 58 78 Q45 85 35 78 Z" fill="#22C55E"/></svg>`
  },
  {
    id: 'book',
    name: 'Open Book',
    tags: 'book school read library study education',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M12 28 Q32 22 50 32 L50 78 Q32 68 12 74 Z" fill="#FEF08A" stroke="#854D0E" stroke-width="3"/><path d="M88 28 Q68 22 50 32 L50 78 Q68 68 88 74 Z" fill="#FEF9C3" stroke="#854D0E" stroke-width="3"/><line x1="22" y1="42" x2="42" y2="45" stroke="#A16207" stroke-width="2"/><line x1="22" y1="54" x2="42" y2="57" stroke="#A16207" stroke-width="2"/><line x1="58" y1="45" x2="78" y2="42" stroke="#A16207" stroke-width="2"/><line x1="58" y1="57" x2="78" y2="54" stroke="#A16207" stroke-width="2"/></svg>`
  },
  {
    id: 'flask',
    name: 'Science Flask',
    tags: 'science chemistry lab flask experiment potion',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M40 16 L60 16 L60 34 L80 78 Q82 84 74 84 L26 84 Q18 84 20 78 L40 34 Z" fill="#E0F2FE" stroke="#0369A1" stroke-width="3"/><path d="M27 62 L73 62 L79 78 Q81 83 74 83 L26 83 Q19 83 21 78 Z" fill="#34D399"/><circle cx="44" cy="72" r="3" fill="#FFFFFF"/><circle cx="56" cy="68" r="4" fill="#FFFFFF"/><line x1="36" y1="16" x2="64" y2="16" stroke="#0369A1" stroke-width="4" stroke-linecap="round"/></svg>`
  },
  {
    id: 'cat',
    name: 'Cute Cat',
    tags: 'cat animal pet kitten cute mammal',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="22,42 26,16 44,32" fill="#FDBA74" stroke="#9A3412" stroke-width="3"/><polygon points="78,42 74,16 56,32" fill="#FDBA74" stroke="#9A3412" stroke-width="3"/><circle cx="50" cy="56" r="30" fill="#FED7AA" stroke="#9A3412" stroke-width="3"/><circle cx="39" cy="52" r="4" fill="#1E293B"/><circle cx="61" cy="52" r="4" fill="#1E293B"/><polygon points="46,60 54,60 50,65" fill="#F43F5E"/><path d="M42 68 Q50 74 50 65 Q50 74 58 68" stroke="#1E293B" stroke-width="2.5" fill="none"/></svg>`
  }
];

const createDefaultSlide = (index = 1) => ({
  id: 'slide_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
  background: '#ffffff',
  elements: [
    {
      id: 'el_title_' + Date.now(),
      type: 'text',
      x: 80,
      y: 60,
      width: 640,
      height: 80,
      text: index === 1 ? 'Presentation Title' : `Slide ${index} Heading`,
      fontSize: index === 1 ? 36 : 28,
      color: '#1e293b',
      bold: true,
      align: 'center'
    },
    {
      id: 'el_body_' + (Date.now() + 1),
      type: 'text',
      x: 100,
      y: 170,
      width: 600,
      height: 180,
      text: 'Click to edit text, grab Move to drag, or drag the corner dot to resize.',
      fontSize: 18,
      color: '#475569',
      bold: false,
      align: 'left'
    }
  ]
});

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Auth State
  const [isRegistering, setIsRegistering] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Teacher Mode & Passcode State
  const [isTeacher, setIsTeacher] = useState(false);
  const [isTeacherPasswordModalOpen, setIsTeacherPasswordModalOpen] = useState(false);
  const [teacherPasswordInput, setTeacherPasswordInput] = useState('');
  const [teacherPasswordError, setTeacherPasswordError] = useState('');

  // Documents & Slideshows List State
  const [documents, setDocuments] = useState([]);
  const [currentDocId, setCurrentDocId] = useState(null);
  const [docType, setDocType] = useState('doc'); // 'doc' | 'slides'
  const [title, setTitle] = useState('Untitled Document');
  const [saveStatus, setSaveStatus] = useState('Saved');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Word Processor Header & Footer State
  const [showHeader, setShowHeader] = useState(true);
  const [showFooter, setShowFooter] = useState(true);
  const [headerText, setHeaderText] = useState('DOCUMENT HEADER\nSecond Line Header');
  const [footerText, setFooterText] = useState('Document Footer\nPage Information');
  const [headerColor, setHeaderColor] = useState('grey');
  const [footerColor, setFooterColor] = useState('grey');
  const [headerAlign, setHeaderAlign] = useState('center');
  const [footerAlign, setFooterAlign] = useState('center');

  // Word Processor Formatting & Stats State
  const [activeFormats, setActiveFormats] = useState({ bold: false, italic: false, underline: false, align: 'left' });
  const [fontFamily, setFontFamily] = useState('Arial');
  const [fontSize, setFontSize] = useState('3');
  const [lineSpacing, setLineSpacing] = useState('1.15');
  const [textColor, setTextColor] = useState('#000000');
  const [highlightColor, setHighlightColor] = useState('#ffffff');
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  // Slideshow Editor & OpenMoji Clipart State
  const [slides, setSlides] = useState([createDefaultSlide(1)]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [draggingElement, setDraggingElement] = useState(null);
  const [resizingElement, setResizingElement] = useState(null);
  const [isClipartModalOpen, setIsClipartModalOpen] = useState(false);
  const [clipartSearch, setClipartSearch] = useState('');
  const [openMojiCatalog, setOpenMojiCatalog] = useState([]);
  const [isLoadingOpenMoji, setIsLoadingOpenMoji] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);

  // Reference Documents & Resizable Split-Screen State
  const [referenceDocs, setReferenceDocs] = useState([]);
  const [activeReferenceDoc, setActiveReferenceDoc] = useState(null);
  const [isRefModalOpen, setIsRefModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [splitWidth, setSplitWidth] = useState(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  // Teacher Upload Form State
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadAssignment, setUploadAssignment] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const editorRef = useRef(null);
  const saveTimeoutRef = useRef(null);
  const slideCanvasRef = useRef(null);

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (usr) => {
      setUser(usr);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Sync User's Documents & Slideshows
  useEffect(() => {
    if (!user || !db) return;

    const docsCollection = collection(db, 'users', user.uid, 'documents');
    const unsubscribe = onSnapshot(docsCollection, (snapshot) => {
      const fetchedDocs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      fetchedDocs.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
      setDocuments(fetchedDocs);

      if (fetchedDocs.length > 0 && !currentDocId) {
        loadDocument(fetchedDocs[0]);
      } else if (fetchedDocs.length === 0 && !currentDocId) {
        createNewDocument('doc');
      }
    });

    return () => unsubscribe();
  }, [user, currentDocId]);

  // 3. Sync Classroom Reference Documents
  useEffect(() => {
    if (!db) return;
    const refCollection = collection(db, 'classroom_reference_materials');
    const unsubscribe = onSnapshot(refCollection, (snapshot) => {
      const fetchedRefs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      fetchedRefs.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setReferenceDocs(fetchedRefs);
    });

    return () => unsubscribe();
  }, []);

  // 4. Load OpenMoji 4,000+ Cartoon Catalog when Clipart Modal Opens
  useEffect(() => {
    if (!isClipartModalOpen || openMojiCatalog.length > 0) return;
    setIsLoadingOpenMoji(true);
    fetch('https://cdn.jsdelivr.net/npm/openmoji@15.0.0/data/openmoji.json')
      .then((res) => res.json())
      .then((data) => {
        const clean = data.filter((item) => !item.skintone && item.hexcode && item.annotation);
        setOpenMojiCatalog(clean);
        setIsLoadingOpenMoji(false);
      })
      .catch((err) => {
        console.warn('OpenMoji catalog load failed:', err);
        setIsLoadingOpenMoji(false);
      });
  }, [isClipartModalOpen, openMojiCatalog.length]);

  // 5. Draggable Split-Screen Mouse Events
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDraggingSplit) return;
      const newWidth = (e.clientX / window.innerWidth) * 100;
      if (newWidth >= 20 && newWidth <= 80) {
        setSplitWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      if (isDraggingSplit) setIsDraggingSplit(false);
    };

    if (isDraggingSplit) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingSplit]);

  // 6. Slide Element Drag-Move Handler
  useEffect(() => {
    const handleSlideDragMove = (e) => {
      if (!draggingElement || !slideCanvasRef.current) return;
      const rect = slideCanvasRef.current.getBoundingClientRect();
      const scaleX = 800 / rect.width;
      const scaleY = 450 / rect.height;

      const rawX = (e.clientX - rect.left) * scaleX - draggingElement.offsetX;
      const rawY = (e.clientY - rect.top) * scaleY - draggingElement.offsetY;

      const clampedX = Math.max(0, Math.min(800 - draggingElement.width, rawX));
      const clampedY = Math.max(0, Math.min(450 - draggingElement.height, rawY));

      setSlides((prev) => {
        const updated = [...prev];
        const currentSlide = { ...updated[activeSlideIndex] };
        currentSlide.elements = currentSlide.elements.map((el) =>
          el.id === draggingElement.id ? { ...el, x: Math.round(clampedX), y: Math.round(clampedY) } : el
        );
        updated[activeSlideIndex] = currentSlide;
        return updated;
      });
    };

    const handleSlideDragUp = () => {
      if (draggingElement) {
        setDraggingElement(null);
        triggerAutoSave();
      }
    };

    if (draggingElement) {
      window.addEventListener('mousemove', handleSlideDragMove);
      window.addEventListener('mouseup', handleSlideDragUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleSlideDragMove);
      window.removeEventListener('mouseup', handleSlideDragUp);
    };
  }, [draggingElement, activeSlideIndex]);

  // 7. Slide Element Corner Drag-Resize Handler
  useEffect(() => {
    const handleResizeMove = (e) => {
      if (!resizingElement || !slideCanvasRef.current) return;
      const rect = slideCanvasRef.current.getBoundingClientRect();
      const scaleX = 800 / rect.width;
      const scaleY = 450 / rect.height;

      const deltaX = (e.clientX - resizingElement.startX) * scaleX;
      const deltaY = (e.clientY - resizingElement.startY) * scaleY;

      const maxWidth = 800 - resizingElement.x;
      const maxHeight = 450 - resizingElement.y;

      const newWidth = Math.round(Math.max(60, Math.min(maxWidth, resizingElement.startWidth + deltaX)));
      const newHeight = Math.round(Math.max(40, Math.min(maxHeight, resizingElement.startHeight + deltaY)));

      setSlides((prev) => {
        const updated = [...prev];
        const currentSlide = { ...updated[activeSlideIndex] };
        currentSlide.elements = currentSlide.elements.map((el) =>
          el.id === resizingElement.id ? { ...el, width: newWidth, height: newHeight } : el
        );
        updated[activeSlideIndex] = currentSlide;
        return updated;
      });
    };

    const handleResizeUp = () => {
      if (resizingElement) {
        setResizingElement(null);
        triggerAutoSave();
      }
    };

    if (resizingElement) {
      window.addEventListener('mousemove', handleResizeMove);
      window.addEventListener('mouseup', handleResizeUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleResizeMove);
      window.removeEventListener('mouseup', handleResizeUp);
    };
  }, [resizingElement, activeSlideIndex]);

  // 8. Arrow-Key Nudging for Selected Slide Elements
  useEffect(() => {
    if (docType !== 'slides' || !selectedElementId || isPresenting) return;
    const handleArrowNudge = (e) => {
      if (document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT') return;
      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const step = e.shiftKey ? 15 : 4;
      setSlides((prev) => {
        const next = prev.map((s, idx) => {
          if (idx !== activeSlideIndex) return s;
          return {
            ...s,
            elements: s.elements.map((el) => {
              if (el.id !== selectedElementId) return el;
              let { x, y } = el;
              if (e.key === 'ArrowLeft') x = Math.max(0, x - step);
              if (e.key === 'ArrowRight') x = Math.min(800 - el.width, x + step);
              if (e.key === 'ArrowUp') y = Math.max(0, y - step);
              if (e.key === 'ArrowDown') y = Math.min(450 - el.height, y + step);
              return { ...el, x, y };
            })
          };
        });
        triggerAutoSave({ slides: next });
        return next;
      });
    };
    window.addEventListener('keydown', handleArrowNudge);
    return () => window.removeEventListener('keydown', handleArrowNudge);
  }, [docType, selectedElementId, activeSlideIndex, isPresenting]);

  // 9. Presentation Keyboard Navigation
  useEffect(() => {
    if (!isPresenting) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setIsPresenting(false);
      if (e.key === 'ArrowRight' || e.key === ' ') {
        setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1));
      }
      if (e.key === 'ArrowLeft') {
        setActiveSlideIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isPresenting, slides.length]);

  // Auth Handlers
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      } else {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      }
      setAuthEmail('');
      setAuthPassword('');
    } catch (err) {
      setAuthError(err.message.replace('Firebase: ', ''));
    }
  };

  const handleLogout = () => {
    signOut(auth);
    setDocuments([]);
    setCurrentDocId(null);
    setActiveReferenceDoc(null);
    setIsTeacher(false);
  };

  // Teacher Mode Passcode
  const handleTeacherModeToggle = () => {
    if (isTeacher) {
      setIsTeacher(false);
    } else {
      setTeacherPasswordInput('');
      setTeacherPasswordError('');
      setIsTeacherPasswordModalOpen(true);
    }
  };

  const handleVerifyTeacherPassword = (e) => {
    e.preventDefault();
    if (teacherPasswordInput === 'TeachYGN12!') {
      setIsTeacher(true);
      setIsTeacherPasswordModalOpen(false);
      setTeacherPasswordInput('');
      setTeacherPasswordError('');
    } else {
      setTeacherPasswordError('Incorrect teacher password. Please try again.');
    }
  };

  // Load & Create Projects
  const loadDocument = (docItem) => {
    setCurrentDocId(docItem.id);
    const type = docItem.docType || 'doc';
    setDocType(type);
    setTitle(docItem.title || (type === 'slides' ? 'Untitled Slideshow' : 'Untitled Document'));

    if (type === 'slides') {
      const loadedSlides = Array.isArray(docItem.slides) && docItem.slides.length > 0
        ? docItem.slides
        : [createDefaultSlide(1)];
      setSlides(loadedSlides);
      setActiveSlideIndex(0);
      setSelectedElementId(null);
    } else {
      setHeaderText(docItem.headerText || 'DOCUMENT HEADER');
      setFooterText(docItem.footerText || 'Document Footer');
      setShowHeader(docItem.showHeader !== undefined ? docItem.showHeader : true);
      setShowFooter(docItem.showFooter !== undefined ? docItem.showFooter : true);
      setHeaderColor(docItem.headerColor || 'grey');
      setFooterColor(docItem.footerColor || 'grey');
      setHeaderAlign(docItem.headerAlign || 'center');
      setFooterAlign(docItem.footerAlign || 'center');

      const contentHtml = docItem.content || '<p>Start typing here...</p>';
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.innerHTML = contentHtml;
        }
        updateStats(contentHtml);
      }, 0);
    }
    setSaveStatus('Saved');
  };

  const createNewDocument = async (type = 'doc') => {
    if (!user || !db) return;
    const newDocId = (type === 'slides' ? 'slides_' : 'doc_') + Date.now();
    const initialContent = '<p>Start typing here...</p>';
    const initialSlides = [createDefaultSlide(1)];

    const newDocData = type === 'slides'
      ? {
          docType: 'slides',
          title: 'Untitled Slideshow',
          slides: initialSlides,
          updatedAt: new Date()
        }
      : {
          docType: 'doc',
          title: 'Untitled Document',
          content: initialContent,
          headerText: 'DOCUMENT HEADER',
          footerText: 'Document Footer',
          showHeader: true,
          showFooter: true,
          headerColor: 'grey',
          footerColor: 'grey',
          headerAlign: 'center',
          footerAlign: 'center',
          updatedAt: new Date()
        };

    try {
      await setDoc(doc(db, 'users', user.uid, 'documents', newDocId), newDocData);
      setCurrentDocId(newDocId);
      setDocType(type);
      setTitle(newDocData.title);

      if (type === 'slides') {
        setSlides(initialSlides);
        setActiveSlideIndex(0);
        setSelectedElementId(null);
      } else {
        setHeaderText(newDocData.headerText);
        setFooterText(newDocData.footerText);
        setShowHeader(true);
        setShowFooter(true);
        setHeaderColor('grey');
        setFooterColor('grey');
        setHeaderAlign('center');
        setFooterAlign('center');
        setTimeout(() => {
          if (editorRef.current) {
            editorRef.current.innerHTML = initialContent;
          }
          updateStats(initialContent);
        }, 0);
      }
      setSaveStatus('Saved');
    } catch (err) {
      console.error("Failed to create item:", err);
    }
  };

  const deleteDocument = async (docId, e) => {
    e.stopPropagation();
    if (!user || !db) return;
    if (!window.confirm("Are you sure you want to delete this item? This action cannot be undone.")) {
      return;
    }
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'documents', docId));
      if (currentDocId === docId) setCurrentDocId(null);
    } catch (err) {
      console.error("Failed to delete item:", err);
    }
  };

  const triggerAutoSave = (overrides = {}) => {
    setSaveStatus('Saving...');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    saveTimeoutRef.current = setTimeout(async () => {
      if (!user || !db || !currentDocId) return;
      try {
        const activeType = overrides.docType || docType;
        if (activeType === 'slides') {
          await setDoc(doc(db, 'users', user.uid, 'documents', currentDocId), {
            docType: 'slides',
            title: overrides.title !== undefined ? overrides.title : title,
            slides: overrides.slides !== undefined ? overrides.slides : slides,
            updatedAt: new Date()
          }, { merge: true });
        } else {
          const contentHtml = editorRef.current ? editorRef.current.innerHTML : '';
          await setDoc(doc(db, 'users', user.uid, 'documents', currentDocId), {
            docType: 'doc',
            title: overrides.title !== undefined ? overrides.title : title,
            content: contentHtml,
            headerText: overrides.headerText !== undefined ? overrides.headerText : headerText,
            footerText: overrides.footerText !== undefined ? overrides.footerText : footerText,
            showHeader: overrides.showHeader !== undefined ? overrides.showHeader : showHeader,
            showFooter: overrides.showFooter !== undefined ? overrides.showFooter : showFooter,
            headerColor: overrides.headerColor !== undefined ? overrides.headerColor : headerColor,
            footerColor: overrides.footerColor !== undefined ? overrides.footerColor : footerColor,
            headerAlign: overrides.headerAlign !== undefined ? overrides.headerAlign : headerAlign,
            footerAlign: overrides.footerAlign !== undefined ? overrides.footerAlign : footerAlign,
            updatedAt: new Date()
          }, { merge: true });
        }
        setSaveStatus('Cloud synchronized');
      } catch (err) {
        setSaveStatus('Save Error');
      }
    }, 800);
  };

  // Word Processor Helpers
  const updateStats = (html) => {
    const temp = document.createElement('div');
    temp.innerHTML = html || '';
    const text = temp.innerText || temp.textContent || '';
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setWordCount(words);
    setCharCount(text.length);

    if (editorRef.current) {
      const currentHeight = editorRef.current.scrollHeight;
      const pages = Math.max(1, Math.ceil(currentHeight / 864));
      setPageCount(pages);
    }
  };

  const handleTitleChange = (e) => {
    const val = e.target.value;
    setTitle(val);
    triggerAutoSave({ title: val });
  };

  const toggleHeader = () => {
    const nextVal = !showHeader;
    setShowHeader(nextVal);
    triggerAutoSave({ showHeader: nextVal });
  };

  const toggleFooter = () => {
    const nextVal = !showFooter;
    setShowFooter(nextVal);
    triggerAutoSave({ showFooter: nextVal });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      executeCommand('insertHTML', '&nbsp;&nbsp;&nbsp;&nbsp;');
    }
  };

  const handleEditorInput = () => {
    if (!editorRef.current) return;
    const contentHtml = editorRef.current.innerHTML;
    updateStats(contentHtml);
    checkActiveFormats();
    triggerAutoSave();
  };

  const checkActiveFormats = () => {
    if (!document.getSelection) return;
    setActiveFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      align: document.queryCommandState('justifyLeft') ? 'left' :
             document.queryCommandState('justifyCenter') ? 'center' :
             document.queryCommandState('justifyRight') ? 'right' : 'left'
    });
  };

  const executeCommand = (cmd, val = null) => {
    if (editorRef.current) editorRef.current.focus();

    if (cmd === 'insertUnorderedList') {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      let node = selection.anchorNode;
      const existingLi = node?.nodeType === 3 ? node.parentElement?.closest('li') : node?.closest?.('li');

      if (existingLi) {
        document.execCommand('outdent', false, null);
      } else {
        document.execCommand('formatBlock', false, 'p');
        document.execCommand('insertUnorderedList', false, null);
      }
    } else {
      document.execCommand(cmd, false, val);
    }

    checkActiveFormats();
    handleEditorInput();
  };

  const applyFontSize = (size) => { setFontSize(size); executeCommand('fontSize', size); };
  const applyFontFamily = (font) => { setFontFamily(font); executeCommand('fontName', font); };
  const applyLineSpacing = (spacing) => {
    setLineSpacing(spacing);
    if (editorRef.current) { editorRef.current.style.lineHeight = spacing; handleEditorInput(); }
  };
  const applyTextColor = (color) => { setTextColor(color); executeCommand('foreColor', color); };
  const applyHighlightColor = (color) => { setHighlightColor(color); executeCommand('hiliteColor', color); };

  // --------------------------------------------------------------------
  // Slideshow Operations
  // --------------------------------------------------------------------
  const addSlide = () => {
    const newSlide = createDefaultSlide(slides.length + 1);
    const nextSlides = [...slides, newSlide];
    setSlides(nextSlides);
    setActiveSlideIndex(nextSlides.length - 1);
    setSelectedElementId(null);
    triggerAutoSave({ slides: nextSlides });
  };

  const deleteSlide = (index, e) => {
    if (e) e.stopPropagation();
    if (slides.length <= 1) {
      alert("A presentation must contain at least one slide.");
      return;
    }
    if (!window.confirm(`Delete Slide ${index + 1}?`)) return;
    const nextSlides = slides.filter((_, idx) => idx !== index);
    const nextIdx = Math.min(activeSlideIndex, nextSlides.length - 1);
    setSlides(nextSlides);
    setActiveSlideIndex(nextIdx);
    setSelectedElementId(null);
    triggerAutoSave({ slides: nextSlides });
  };

  const addTextBoxToSlide = () => {
    const newEl = {
      id: 'txt_' + Date.now(),
      type: 'text',
      x: 180,
      y: 160,
      width: 420,
      height: 100,
      text: 'New Text Box',
      fontSize: 20,
      color: '#1e293b',
      bold: false,
      align: 'left'
    };
    const nextSlides = slides.map((s, idx) =>
      idx === activeSlideIndex ? { ...s, elements: [...s.elements, newEl] } : s
    );
    setSlides(nextSlides);
    setSelectedElementId(newEl.id);
    triggerAutoSave({ slides: nextSlides });
  };

  const addClipartToSlide = (clipartItem) => {
    const newEl = {
      id: 'img_' + Date.now(),
      type: 'image',
      x: 320,
      y: 140,
      width: 140,
      height: 140,
      svg: clipartItem.svg,
      name: clipartItem.name
    };
    const nextSlides = slides.map((s, idx) =>
      idx === activeSlideIndex ? { ...s, elements: [...s.elements, newEl] } : s
    );
    setSlides(nextSlides);
    setSelectedElementId(newEl.id);
    setIsClipartModalOpen(false);
    triggerAutoSave({ slides: nextSlides });
  };

  const addOpenMojiToSlide = (emojiItem) => {
    const url = `https://cdn.jsdelivr.net/npm/openmoji@15.0.0/color/svg/${emojiItem.hexcode}.svg`;
    const newEl = {
      id: 'img_' + Date.now(),
      type: 'image',
      x: 320,
      y: 140,
      width: 140,
      height: 140,
      imageUrl: url,
      name: emojiItem.annotation
    };
    const nextSlides = slides.map((s, idx) =>
      idx === activeSlideIndex ? { ...s, elements: [...s.elements, newEl] } : s
    );
    setSlides(nextSlides);
    setSelectedElementId(newEl.id);
    setIsClipartModalOpen(false);
    triggerAutoSave({ slides: nextSlides });
  };

  const updateSlideElement = (elId, patch) => {
    const nextSlides = slides.map((s, idx) => {
      if (idx !== activeSlideIndex) return s;
      return {
        ...s,
        elements: s.elements.map((el) => (el.id === elId ? { ...el, ...patch } : el))
      };
    });
    setSlides(nextSlides);
    triggerAutoSave({ slides: nextSlides });
  };

  const deleteSelectedElement = () => {
    if (!selectedElementId) return;
    const nextSlides = slides.map((s, idx) => {
      if (idx !== activeSlideIndex) return s;
      return {
        ...s,
        elements: s.elements.filter((el) => el.id !== selectedElementId)
      };
    });
    setSlides(nextSlides);
    setSelectedElementId(null);
    triggerAutoSave({ slides: nextSlides });
  };

  const updateSlideBackground = (bgColor) => {
    const nextSlides = slides.map((s, idx) =>
      idx === activeSlideIndex ? { ...s, background: bgColor } : s
    );
    setSlides(nextSlides);
    triggerAutoSave({ slides: nextSlides });
  };

  // Teacher Reference PDF Upload
  const handleTeacherUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle || !uploadAssignment) {
      alert("Please fill out all fields and select a PDF file.");
      return;
    }

    const MAX_FILE_SIZE = 50 * 1024 * 1024;
    if (uploadFile.size > MAX_FILE_SIZE) {
      alert(`File is too large (${(uploadFile.size / 1024 / 1024).toFixed(1)} MB). Please select a PDF under 50 MB.`);
      return;
    }

    setIsUploading(true);

    try {
      const fileId = 'ref_' + Date.now();
      const storagePath = `reference_materials/${fileId}_${uploadFile.name}`;
      const fileRef = storageRef(storage, storagePath);
      const uploadTask = uploadBytesResumable(fileRef, uploadFile);

      uploadTask.on(
        'state_changed',
        () => {},
        (error) => {
          console.error("Storage upload failed:", error);
          alert("Upload failed. Verify Firebase Storage rules are published.");
          setIsUploading(false);
        },
        async () => {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          const dateString = new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          });

          await setDoc(doc(db, 'classroom_reference_materials', fileId), {
            id: fileId,
            title: uploadTitle,
            assignment: uploadAssignment,
            dateUploaded: dateString,
            timestamp: Date.now(),
            uploadedBy: user.email,
            fileData: downloadUrl,
            storagePath: storagePath
          });

          setIsUploading(false);
          setIsUploadModalOpen(false);
          setUploadTitle('');
          setUploadAssignment('');
          setUploadFile(null);
        }
      );
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload reference document.");
      setIsUploading(false);
    }
  };

  const deleteReferenceDoc = async (itemOrId, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this reference document?")) return;

    const docId = typeof itemOrId === 'object' ? itemOrId?.id : itemOrId;
    const storagePath = typeof itemOrId === 'object' ? itemOrId?.storagePath : null;

    if (!docId) return;

    try {
      await deleteDoc(doc(db, 'classroom_reference_materials', docId));
      if (storagePath && storage) {
        const fileRef = storageRef(storage, storagePath);
        await deleteObject(fileRef).catch((err) => console.warn("Storage cleanup:", err));
      }
      if (activeReferenceDoc?.id === docId) setActiveReferenceDoc(null);
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete reference document.");
    }
  };

  // USB / Disk Save & Open Operations
  const handleSaveToUSB = async (format = 'wpdoc') => {
    const safeTitle = title || 'project';
    if (docType === 'slides') {
      const slidePayload = JSON.stringify({
        docType: 'slides',
        title: safeTitle,
        slides,
        savedAt: new Date().toISOString()
      }, null, 2);
      const blob = new Blob([slidePayload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeTitle}.wpslides`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setSaveStatus('Saved as .wpslides');
      return;
    }

    const rawContent = editorRef.current ? editorRef.current.innerHTML : '';
    let filePayload = '';
    let mimeType = 'text/plain';
    let fileExtension = format;

    if (format === 'doc') {
      mimeType = 'application/msword';
      fileExtension = 'doc';
      filePayload = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset="utf-8"><title>${safeTitle}</title></head>
        <body>
          ${showHeader && headerText ? `<div>${headerText}</div>` : ''}
          ${rawContent}
          ${showFooter && footerText ? `<div>${footerText}</div>` : ''}
        </body>
        </html>
      `;
    } else if (format === 'txt') {
      mimeType = 'text/plain';
      fileExtension = 'txt';
      const temp = document.createElement('div');
      temp.innerHTML = rawContent;
      filePayload = temp.innerText || temp.textContent || '';
    } else {
      mimeType = 'application/json';
      fileExtension = 'wpdoc';
      filePayload = JSON.stringify({
        docType: 'doc',
        title: safeTitle,
        content: rawContent,
        headerText,
        footerText,
        showHeader,
        showFooter,
        headerColor,
        footerColor,
        headerAlign,
        footerAlign,
        savedAt: new Date().toISOString()
      }, null, 2);
    }

    const blob = new Blob([filePayload], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeTitle}.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setSaveStatus(`Saved as .${fileExtension}`);
  };

  const handleOpenFromUSB = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.wpdoc,.wpslides,.json,.docx,.html,.htm,.txt';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const cleanTitle = file.name.replace(/\.[^/.]+$/, "");
      const ext = file.name.split('.').pop().toLowerCase();

      try {
        if (ext === 'docx') {
          const arrayBuffer = await file.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer });
          setDocType('doc');
          setTitle(cleanTitle);
          if (editorRef.current) editorRef.current.innerHTML = result.value || '<p></p>';
          updateStats(result.value || '');
          triggerAutoSave({ docType: 'doc', title: cleanTitle });
          return;
        }

        const rawText = await file.text();
        if (ext === 'wpslides' || ext === 'wpdoc' || ext === 'json') {
          const data = JSON.parse(rawText);
          if (data.docType === 'slides' && Array.isArray(data.slides)) {
            setDocType('slides');
            setTitle(data.title || cleanTitle);
            setSlides(data.slides);
            setActiveSlideIndex(0);
            triggerAutoSave({ docType: 'slides', title: data.title || cleanTitle, slides: data.slides });
            return;
          }
          setDocType('doc');
          setTitle(data.title || cleanTitle);
          if (editorRef.current) editorRef.current.innerHTML = data.content || '<p></p>';
          updateStats(data.content || '');
          triggerAutoSave({ docType: 'doc', title: data.title || cleanTitle });
          return;
        }

        setDocType('doc');
        setTitle(cleanTitle);
        const formatted = `<p>${rawText}</p>`;
        if (editorRef.current) editorRef.current.innerHTML = formatted;
        updateStats(formatted);
        triggerAutoSave({ docType: 'doc', title: cleanTitle });
      } catch (err) {
        alert(`Could not open ${file.name}.`);
      }
    };
    input.click();
  };

  const handlePrint = () => window.print();

  const printReferenceDoc = () => {
    if (!activeReferenceDoc) return;
    const printWindow = window.open(activeReferenceDoc.fileData);
    if (printWindow) {
      printWindow.focus();
      printWindow.print();
    }
  };

  const currentSlide = slides[activeSlideIndex] || slides[0];
  const selectedElement = currentSlide?.elements?.find((el) => el.id === selectedElementId) || null;

  // Combined Search: Local Built-in SVGs + OpenMoji 4,000+ Catalog
  const searchQuery = clipartSearch.toLowerCase().trim();
  const filteredLocalClipart = CARTOON_CLIPART.filter((item) => {
    if (!searchQuery) return true;
    return item.name.toLowerCase().includes(searchQuery) || item.tags.includes(searchQuery);
  });

  const filteredOpenMoji = openMojiCatalog
    .filter((item) => {
      if (!searchQuery) {
        return ['animals-nature', 'objects', 'travel-places', 'food-drink', 'activities'].includes(item.group);
      }
      const annotation = (item.annotation || '').toLowerCase();
      const tags = (item.tags || '').toLowerCase();
      const openmojiTags = (item.openmoji_tags || '').toLowerCase();
      return annotation.includes(searchQuery) || tags.includes(searchQuery) || openmojiTags.includes(searchQuery);
    })
    .slice(0, 60);

  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-900 text-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  // Auth Screen
  if (!user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-100 font-sans">
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-2xl border border-slate-200">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-md">
              <FileText className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Classroom Studio</h1>
          </div>

          <h2 className="text-center text-sm font-semibold text-slate-500 mb-6">
            {isRegistering ? 'Create a new student account' : 'Sign in to access your documents & slides'}
          </h2>

          {authError && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-xs text-red-600 border border-red-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700 transition-colors"
            >
              {isRegistering ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500">
            {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => { setIsRegistering(!isRegistering); setAuthError(''); }}
              className="font-semibold text-blue-600 hover:underline"
            >
              {isRegistering ? 'Sign In' : 'Register now'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-root-container flex h-screen w-full flex-col bg-slate-100 font-sans text-slate-800 antialiased overflow-hidden">
      <style>{`
        .outline-none ul {
          list-style-type: disc !important;
          margin-left: 1.5rem !important;
          padding-left: 1rem !important;
        }
        .outline-none ol {
          list-style-type: decimal !important;
          margin-left: 1.5rem !important;
          padding-left: 1rem !important;
        }
        .outline-none li {
          display: list-item !important;
        }
        @media print {
          header, aside, .no-print, .toolbar-container, .status-bar, .split-pane-left {
            display: none !important;
          }
          html, body, #root, .app-root-container, .main-workspace, .main-content, .scroll-wrapper {
            background: white !important;
            overflow: visible !important;
            height: auto !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            position: static !important;
          }
          @page {
            size: 8.5in 11in;
            margin: 0.75in;
          }
          .print-header-spacer { height: 60px; }
          .print-footer-spacer { height: 60px; }
          .print-header-fixed {
            position: fixed;
            top: 0; left: 0; right: 0;
            border-bottom: 1px solid #e2e8f0;
            font-size: 9pt;
            padding-bottom: 4px;
            white-space: pre-wrap;
          }
          .print-footer-fixed {
            position: fixed;
            bottom: 0; left: 0; right: 0;
            border-top: 1px solid #e2e8f0;
            font-size: 9pt;
            padding-top: 4px;
            white-space: pre-wrap;
          }
        }
      `}</style>

      {/* Printable Table Layout for Word Processor */}
      {docType === 'doc' && (
        <div className="hidden print:block w-full">
          <table className="w-full">
            {showHeader && (
              <thead>
                <tr>
                  <td>
                    <div className="print-header-spacer" />
                    <div
                      className="print-header-fixed"
                      style={{ textAlign: headerAlign, color: headerColor === 'black' ? '#000000' : '#64748b' }}
                    >
                      {headerText}
                    </div>
                  </td>
                </tr>
              </thead>
            )}
            <tbody>
              <tr>
                <td>
                  <div
                    dangerouslySetInnerHTML={{ __html: editorRef.current ? editorRef.current.innerHTML : '' }}
                    className="text-slate-900 leading-relaxed font-sans"
                  />
                </td>
              </tr>
            </tbody>
            {showFooter && (
              <tfoot>
                <tr>
                  <td>
                    <div className="print-footer-spacer" />
                    <div
                      className="print-footer-fixed"
                      style={{ textAlign: footerAlign, color: footerColor === 'black' ? '#000000' : '#64748b' }}
                    >
                      {footerText}
                    </div>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}

      {/* Screen Header */}
      <header className="no-print flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            title="Toggle Sidebar"
          >
            <FolderOpen className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg text-white font-bold shadow-md ${docType === 'slides' ? 'bg-amber-500' : 'bg-blue-600'}`}>
              {docType === 'slides' ? <Presentation className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
            </div>
            <div className="flex flex-col">
              <input
                type="text"
                value={title}
                onChange={handleTitleChange}
                className="h-7 w-60 rounded border border-transparent px-1.5 text-base font-semibold text-slate-800 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
              <div className="flex items-center gap-1.5 px-1 text-xs text-slate-400">
                {saveStatus === 'Saving...' ? (
                  <span className="flex items-center gap-1 text-amber-600"><Clock className="h-3 w-3 animate-spin" /> Saving...</span>
                ) : (
                  <span className="flex items-center gap-1 text-emerald-600"><Check className="h-3 w-3" /> {saveStatus}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRefModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 shadow-sm hover:bg-purple-100 transition-colors"
          >
            <BookOpen className="h-4 w-4 text-purple-600" /> Reference Docs ({referenceDocs.length})
          </button>

          {isTeacher && (
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm hover:bg-emerald-100 transition-colors"
            >
              <Upload className="h-4 w-4 text-emerald-600" /> Upload PDF
            </button>
          )}

          <div className="h-5 w-[1px] bg-slate-200 mx-1" />

          {docType === 'doc' && (
            <button onClick={handlePrint} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
              <Printer className="h-4 w-4 text-slate-500" /> Print
            </button>
          )}

          <button
            onClick={handleOpenFromUSB}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <FolderOpen className="h-4 w-4 text-slate-500" /> Open
          </button>

          <div className="relative group">
            <button className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
              <HardDrive className="h-4 w-4 text-slate-500" /> Save
            </button>
            <div className="absolute right-0 top-full mt-1 hidden w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg group-hover:block z-30">
              {docType === 'slides' ? (
                <button onClick={() => handleSaveToUSB('wpslides')} className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  <Presentation className="h-4 w-4 text-amber-500" /> Slideshow File (.wpslides)
                </button>
              ) : (
                <>
                  <button onClick={() => handleSaveToUSB('doc')} className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    <FileText className="h-4 w-4 text-blue-600" /> Word Document (.doc)
                  </button>
                  <button onClick={() => handleSaveToUSB('txt')} className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    <FileCode className="h-4 w-4 text-slate-500" /> Plain Text (.txt)
                  </button>
                  <button onClick={() => handleSaveToUSB('wpdoc')} className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    <HardDrive className="h-4 w-4 text-emerald-600" /> Project File (.wpdoc)
                  </button>
                </>
              )}
            </div>
          </div>

          <button
            onClick={handleTeacherModeToggle}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${isTeacher ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
          >
            {isTeacher ? <Shield className="h-3.5 w-3.5 text-amber-600" /> : <User className="h-3.5 w-3.5 text-slate-500" />}
            {isTeacher ? 'Teacher' : 'Student'}
          </button>

          <div className="flex items-center gap-2 border-l border-slate-200 pl-2">
            <span className="hidden xl:inline text-xs font-semibold text-slate-600 max-w-[140px] truncate">{user.email}</span>
            <button onClick={handleLogout} className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">
              <LogOut className="h-3.5 w-3.5" /> Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="main-workspace flex flex-1 overflow-hidden relative">
        {/* Left Files Sidebar with Scrollbar */}
        <aside className={`no-print flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}`}>
          <div className="flex h-full flex-col p-3 overflow-hidden">
            <div className="grid grid-cols-2 gap-1.5 shrink-0 mb-3">
              <button
                onClick={() => createNewDocument('doc')}
                className="flex items-center justify-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                <Plus className="h-3.5 w-3.5" /> Doc
              </button>
              <button
                onClick={() => createNewDocument('slides')}
                className="flex items-center justify-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                <Plus className="h-3.5 w-3.5" /> Slides
              </button>
            </div>

            <div className="shrink-0 text-xs font-bold uppercase text-slate-400 mb-2">
              My Projects ({documents.length})
            </div>

            <div className="flex-1 overflow-y-auto space-y-1 pr-1">
              {documents.map((docItem) => {
                const isSlideItem = docItem.docType === 'slides';
                const isActive = currentDocId === docItem.id;
                return (
                  <div
                    key={docItem.id}
                    onClick={() => loadDocument(docItem)}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium cursor-pointer ${
                      isActive
                        ? isSlideItem ? 'bg-amber-500 text-white' : 'bg-blue-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {isSlideItem ? (
                        <Presentation className="h-3.5 w-3.5 shrink-0 opacity-85" />
                      ) : (
                        <FileText className="h-3.5 w-3.5 shrink-0 opacity-85" />
                      )}
                      <span className="truncate">{docItem.title || 'Untitled'}</span>
                    </div>
                    <button onClick={(e) => deleteDocument(docItem.id, e)} className="p-1 opacity-75 hover:opacity-100">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* SPLIT PANE LEFT: Resizable PDF Reference Viewer */}
        {activeReferenceDoc && (
          <>
            <div
              className="split-pane-left flex flex-col bg-slate-100 overflow-hidden shrink-0"
              style={{ width: `${splitWidth}%` }}
            >
              <div className="flex h-11 items-center justify-between border-b border-slate-200 bg-white px-3 shadow-sm select-none">
                <div className="flex items-center gap-2 truncate">
                  <BookOpen className="h-4 w-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-800 truncate">{activeReferenceDoc.title}</span>
                  <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700 shrink-0">
                    {activeReferenceDoc.assignment}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={printReferenceDoc}
                    className="flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print PDF
                  </button>
                  <button
                    onClick={() => setActiveReferenceDoc(null)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative flex-1 bg-slate-700">
                {isDraggingSplit && <div className="absolute inset-0 z-20 bg-transparent cursor-col-resize" />}
                <iframe
                  src={`https://docs.google.com/viewer?url=${encodeURIComponent(activeReferenceDoc.fileData)}&embedded=true`}
                  className="h-full w-full border-none"
                  title="Reference PDF Viewer"
                />
              </div>
            </div>

            <div
              onMouseDown={() => setIsDraggingSplit(true)}
              className="no-print relative flex w-2 cursor-col-resize items-center justify-center bg-slate-300 hover:bg-purple-500 active:bg-purple-600 transition-colors z-30 select-none group"
              title="Drag left or right to resize panes"
            >
              <div className="h-8 w-1 rounded-full bg-slate-400 group-hover:bg-white" />
            </div>
          </>
        )}

        {/* RIGHT PANE: Either Word Processor OR Slideshow Studio */}
        <div
          className="main-content flex flex-1 flex-col overflow-hidden bg-slate-200 print:hidden"
          style={activeReferenceDoc ? { width: `${100 - splitWidth}%` } : { width: '100%' }}
        >
          {docType === 'slides' ? (
            /* ================= SLIDESHOW EDITOR VIEW ================= */
            <>
              {/* Slideshow Toolbar */}
              <div className="toolbar-container no-print flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-2 shadow-sm z-10">
                <button
                  onClick={addSlide}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <Plus className="h-3.5 w-3.5" /> New Slide
                </button>

                <button
                  onClick={addTextBoxToSlide}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Type className="h-3.5 w-3.5 text-blue-600" /> Add Text Box
                </button>

                <button
                  onClick={() => { setClipartSearch(''); setIsClipartModalOpen(true); }}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-emerald-600" /> Cartoon Clipart
                </button>

                <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-50">
                  <span>Slide Color:</span>
                  <input
                    type="color"
                    value={currentSlide?.background || '#ffffff'}
                    onChange={(e) => updateSlideBackground(e.target.value)}
                    className="h-5 w-5 cursor-pointer border-none bg-transparent"
                  />
                </label>

                {selectedElement && (
                  <>
                    <div className="h-5 w-[1px] bg-slate-200 mx-1" />
                    {selectedElement.type === 'text' && (
                      <>
                        <select
                          value={selectedElement.fontSize}
                          onChange={(e) => updateSlideElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                          className="h-7 rounded border border-slate-200 bg-slate-50 px-1.5 text-xs"
                        >
                          <option value={14}>14 px</option>
                          <option value={18}>18 px</option>
                          <option value={24}>24 px</option>
                          <option value={32}>32 px</option>
                          <option value={44}>44 px</option>
                        </select>
                        <button
                          onClick={() => updateSlideElement(selectedElement.id, { bold: !selectedElement.bold })}
                          className={`p-1.5 rounded ${selectedElement.bold ? 'bg-slate-200 text-blue-600' : 'hover:bg-slate-100'}`}
                        >
                          <Bold className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="color"
                          value={selectedElement.color}
                          onChange={(e) => updateSlideElement(selectedElement.id, { color: e.target.value })}
                          className="h-6 w-6 cursor-pointer border-none bg-transparent"
                        />
                      </>
                    )}
                    <button
                      onClick={() =>
                        updateSlideElement(selectedElement.id, {
                          width: Math.min(760, selectedElement.width + 30),
                          height: Math.min(420, selectedElement.height + 30)
                        })
                      }
                      className="rounded border border-slate-200 px-2 py-1 text-xs font-semibold hover:bg-slate-100"
                    >
                      + Size
                    </button>
                    <button
                      onClick={() =>
                        updateSlideElement(selectedElement.id, {
                          width: Math.max(60, selectedElement.width - 30),
                          height: Math.max(40, selectedElement.height - 30)
                        })
                      }
                      className="rounded border border-slate-200 px-2 py-1 text-xs font-semibold hover:bg-slate-100"
                    >
                      - Size
                    </button>
                    <button
                      onClick={deleteSelectedElement}
                      className="flex items-center gap-1 rounded bg-red-50 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </>
                )}

                <div className="ml-auto">
                  <button
                    onClick={() => setIsPresenting(true)}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-amber-600"
                  >
                    <Play className="h-3.5 w-3.5" /> Present
                  </button>
                </div>
              </div>

              {/* Slideshow Filmstrip + Interactive 16:9 Canvas */}
              <div className="flex flex-1 overflow-hidden">
                {/* Slide Thumbnails Filmstrip */}
                <div className="w-44 shrink-0 overflow-y-auto border-r border-slate-300 bg-slate-100 p-3 space-y-2.5">
                  {slides.map((s, idx) => (
                    <div
                      key={s.id}
                      onClick={() => { setActiveSlideIndex(idx); setSelectedElementId(null); }}
                      className={`group relative rounded-lg border-2 p-1.5 cursor-pointer transition-all ${
                        idx === activeSlideIndex ? 'border-amber-500 bg-amber-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1 text-[10px] font-bold text-slate-500">
                        <span>Slide {idx + 1}</span>
                        {slides.length > 1 && (
                          <button
                            onClick={(e) => deleteSlide(idx, e)}
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <div
                        className="h-20 w-full rounded border border-slate-200 overflow-hidden relative"
                        style={{ backgroundColor: s.background || '#ffffff' }}
                      >
                        <div className="p-1 text-[7px] text-slate-600 truncate">
                          {s.elements.find((e) => e.type === 'text')?.text || 'Empty Slide'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Main Slide Canvas Stage */}
                <div
                  className="flex-1 overflow-auto flex items-center justify-center p-6 bg-slate-200"
                  onClick={() => setSelectedElementId(null)}
                >
                  <div
                    ref={slideCanvasRef}
                    className="relative w-[800px] h-[450px] shrink-0 rounded-lg shadow-2xl border border-slate-300 overflow-hidden select-none"
                    style={{ backgroundColor: currentSlide?.background || '#ffffff' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {currentSlide?.elements?.map((el) => {
                      const isSelected = el.id === selectedElementId;
                      const startDrag = (e) => {
                        e.stopPropagation();
                        setSelectedElementId(el.id);
                        const rect = slideCanvasRef.current.getBoundingClientRect();
                        const scaleX = 800 / rect.width;
                        const scaleY = 450 / rect.height;
                        setDraggingElement({
                          id: el.id,
                          offsetX: (e.clientX - rect.left) * scaleX - el.x,
                          offsetY: (e.clientY - rect.top) * scaleY - el.y,
                          width: el.width,
                          height: el.height
                        });
                      };

                      const startResize = (e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setSelectedElementId(el.id);
                        setResizingElement({
                          id: el.id,
                          startX: e.clientX,
                          startY: e.clientY,
                          startWidth: el.width,
                          startHeight: el.height,
                          x: el.x,
                          y: el.y
                        });
                      };

                      return (
                        <div
                          key={el.id}
                          onMouseDown={(e) => {
                            setSelectedElementId(el.id);
                            if (e.target.tagName !== 'TEXTAREA') {
                              startDrag(e);
                            }
                          }}
                          style={{
                            position: 'absolute',
                            left: `${el.x}px`,
                            top: `${el.y}px`,
                            width: `${el.width}px`,
                            height: `${el.height}px`
                          }}
                          className={`group rounded transition-shadow ${
                            isSelected ? 'ring-2 ring-amber-500 bg-amber-50/10' : 'hover:ring-1 hover:ring-slate-300'
                          }`}
                        >
                          {/* Dedicated Move Handle Pill */}
                          <div
                            onMouseDown={startDrag}
                            title="Drag to move"
                            className={`absolute -top-6 left-0 flex items-center gap-1 rounded-t bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white shadow cursor-grab active:cursor-grabbing select-none transition-opacity ${
                              isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <span>⋮⋮ Move</span>
                          </div>

                          {/* Bottom-Right Corner Drag-Resize Handle */}
                          <div
                            onMouseDown={startResize}
                            title="Drag corner to resize"
                            className={`absolute -bottom-2 -right-2 h-4 w-4 rounded-full border-2 border-white bg-amber-500 shadow cursor-nwse-resize z-10 transition-opacity ${
                              isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          />

                          {el.type === 'text' ? (
                            <textarea
                              value={el.text}
                              onChange={(e) => updateSlideElement(el.id, { text: e.target.value })}
                              onFocus={() => setSelectedElementId(el.id)}
                              style={{
                                fontSize: `${el.fontSize}px`,
                                color: el.color,
                                fontWeight: el.bold ? 'bold' : 'normal',
                                textAlign: el.align || 'left'
                              }}
                              className="h-full w-full resize-none bg-transparent p-2 focus:outline-none cursor-text"
                            />
                          ) : el.imageUrl ? (
                            <img
                              src={el.imageUrl}
                              alt={el.name || 'Cartoon illustration'}
                              className="h-full w-full object-contain pointer-events-none cursor-grab"
                            />
                          ) : (
                            <div
                              className="h-full w-full pointer-events-none cursor-grab"
                              dangerouslySetInnerHTML={{ __html: el.svg }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Slideshow Status Bar */}
              <div className="status-bar no-print flex h-8 items-center justify-between border-t border-slate-200 bg-white px-4 text-xs font-semibold text-slate-500">
                <span>Slideshow Presentation Studio</span>
                <span>Slide {activeSlideIndex + 1} of {slides.length}</span>
              </div>
            </>
          ) : (
            /* ================= WORD PROCESSOR VIEW ================= */
            <>
              <div className="toolbar-container no-print flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-white px-4 py-2 shadow-sm z-10">
                <button
                  onClick={() => executeCommand('undo')}
                  className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
                  title="Undo (Ctrl+Z)"
                >
                  <Undo className="h-4 w-4" />
                </button>

                <div className="h-5 w-[1px] bg-slate-200 mx-1" />

                <select value={fontFamily} onChange={(e) => applyFontFamily(e.target.value)} className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700">
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Courier New">Courier New</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Verdana">Verdana</option>
                </select>

                <select value={fontSize} onChange={(e) => applyFontSize(e.target.value)} className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700">
                  <option value="1">8 pt</option>
                  <option value="2">10 pt</option>
                  <option value="3">12 pt</option>
                  <option value="4">14 pt</option>
                  <option value="5">18 pt</option>
                  <option value="6">24 pt</option>
                  <option value="7">36 pt</option>
                </select>

                <div className="h-5 w-[1px] bg-slate-200 mx-1" />

                <button onClick={() => executeCommand('bold')} className={`p-1.5 rounded hover:bg-slate-100 ${activeFormats.bold ? 'bg-slate-200 text-blue-600' : ''}`} title="Bold"><Bold className="h-4 w-4" /></button>
                <button onClick={() => executeCommand('italic')} className={`p-1.5 rounded hover:bg-slate-100 ${activeFormats.italic ? 'bg-slate-200 text-blue-600' : ''}`} title="Italic"><Italic className="h-4 w-4" /></button>
                <button onClick={() => executeCommand('underline')} className={`p-1.5 rounded hover:bg-slate-100 ${activeFormats.underline ? 'bg-slate-200 text-blue-600' : ''}`} title="Underline"><Underline className="h-4 w-4" /></button>
                <button onClick={() => executeCommand('insertUnorderedList')} className="p-1.5 rounded hover:bg-slate-100 text-slate-700" title="Bullet List"><List className="h-4 w-4" /></button>

                <div className="h-5 w-[1px] bg-slate-200 mx-1" />

                <select value={lineSpacing} onChange={(e) => applyLineSpacing(e.target.value)} className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700">
                  <option value="1.0">Single (1.0)</option>
                  <option value="1.15">1.15</option>
                  <option value="1.5">1.5</option>
                  <option value="2.0">Double (2.0)</option>
                </select>

                <div className="h-5 w-[1px] bg-slate-200 mx-1" />

                <button onClick={() => executeCommand('justifyLeft')} className={`p-1.5 rounded hover:bg-slate-100 ${activeFormats.align === 'left' ? 'bg-slate-200 text-blue-600' : ''}`}><AlignLeft className="h-4 w-4" /></button>
                <button onClick={() => executeCommand('justifyCenter')} className={`p-1.5 rounded hover:bg-slate-100 ${activeFormats.align === 'center' ? 'bg-slate-200 text-blue-600' : ''}`}><AlignCenter className="h-4 w-4" /></button>
                <button onClick={() => executeCommand('justifyRight')} className={`p-1.5 rounded hover:bg-slate-100 ${activeFormats.align === 'right' ? 'bg-slate-200 text-blue-600' : ''}`}><AlignRight className="h-4 w-4" /></button>

                <div className="h-5 w-[1px] bg-slate-200 mx-1" />

                <label className="flex items-center gap-1 cursor-pointer" title="Text Color">
                  <Palette className="h-4 w-4 text-slate-600" />
                  <input type="color" value={textColor} onChange={(e) => applyTextColor(e.target.value)} className="h-6 w-6 cursor-pointer border-none bg-transparent" />
                </label>
                <label className="flex items-center gap-1 cursor-pointer" title="Highlight Color">
                  <Highlighter className="h-4 w-4 text-slate-600" />
                  <input type="color" value={highlightColor} onChange={(e) => applyHighlightColor(e.target.value)} className="h-6 w-6 cursor-pointer border-none bg-transparent" />
                </label>

                <div className="h-5 w-[1px] bg-slate-200 mx-1" />

                <button
                  onClick={toggleHeader}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold border ${showHeader ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                >
                  <PanelTop className="h-3.5 w-3.5" /> Header {showHeader ? 'On' : 'Off'}
                </button>

                <button
                  onClick={toggleFooter}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold border ${showFooter ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                >
                  <PanelBottom className="h-3.5 w-3.5" /> Footer {showFooter ? 'On' : 'Off'}
                </button>
              </div>

              <div className="scroll-wrapper flex-1 overflow-y-auto bg-slate-200 py-8">
                <div className="mx-auto bg-white rounded shadow-xl border border-slate-300 p-16 w-[816px] min-h-[1056px] h-auto flex flex-col justify-between">
                  {showHeader && (
                    <div className="no-print border-b border-slate-200 pb-3 mb-6">
                      <div className="flex items-center justify-between mb-1.5 gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Header:</span>
                          <div className="flex rounded border border-slate-200 bg-slate-50">
                            <button onClick={() => { setHeaderAlign('left'); triggerAutoSave({ headerAlign: 'left' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${headerAlign === 'left' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>Left</button>
                            <button onClick={() => { setHeaderAlign('center'); triggerAutoSave({ headerAlign: 'center' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${headerAlign === 'center' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>Center</button>
                            <button onClick={() => { setHeaderAlign('right'); triggerAutoSave({ headerAlign: 'right' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${headerAlign === 'right' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>Right</button>
                          </div>
                          <div className="flex rounded border border-slate-200 bg-slate-50">
                            <button onClick={() => { setHeaderColor('grey'); triggerAutoSave({ headerColor: 'grey' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${headerColor === 'grey' ? 'bg-slate-600 text-white' : 'text-slate-600'}`}>Grey</button>
                            <button onClick={() => { setHeaderColor('black'); triggerAutoSave({ headerColor: 'black' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${headerColor === 'black' ? 'bg-black text-white' : 'text-slate-600'}`}>Black</button>
                          </div>
                        </div>
                        <button onClick={toggleHeader} className="text-xs text-slate-400 hover:text-red-500 font-bold">✕</button>
                      </div>
                      <textarea
                        rows={2}
                        value={headerText}
                        onChange={(e) => { setHeaderText(e.target.value); triggerAutoSave({ headerText: e.target.value }); }}
                        placeholder="Header content..."
                        className={`w-full bg-transparent text-xs font-semibold focus:outline-none resize-y ${headerColor === 'black' ? 'text-black' : 'text-slate-400'}`}
                        style={{ textAlign: headerAlign }}
                      />
                    </div>
                  )}

                  <div
                    ref={editorRef}
                    contentEditable
                    spellCheck={true}
                    lang="en"
                    suppressContentEditableWarning
                    onInput={handleEditorInput}
                    onKeyDown={handleKeyDown}
                    onKeyUp={checkActiveFormats}
                    onMouseUp={checkActiveFormats}
                    className="outline-none text-slate-900 leading-relaxed font-sans min-h-[864px] h-auto flex-1"
                  />

                  {showFooter && (
                    <div className="no-print border-t border-slate-200 pt-3 mt-6">
                      <textarea
                        rows={2}
                        value={footerText}
                        onChange={(e) => { setFooterText(e.target.value); triggerAutoSave({ footerText: e.target.value }); }}
                        placeholder="Footer content..."
                        className={`w-full bg-transparent text-xs font-semibold focus:outline-none resize-y mb-1.5 ${footerColor === 'black' ? 'text-black' : 'text-slate-400'}`}
                        style={{ textAlign: footerAlign }}
                      />
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Footer:</span>
                          <div className="flex rounded border border-slate-200 bg-slate-50">
                            <button onClick={() => { setFooterAlign('left'); triggerAutoSave({ footerAlign: 'left' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${footerAlign === 'left' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>Left</button>
                            <button onClick={() => { setFooterAlign('center'); triggerAutoSave({ footerAlign: 'center' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${footerAlign === 'center' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>Center</button>
                            <button onClick={() => { setFooterAlign('right'); triggerAutoSave({ footerAlign: 'right' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${footerAlign === 'right' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>Right</button>
                          </div>
                          <div className="flex rounded border border-slate-200 bg-slate-50">
                            <button onClick={() => { setFooterColor('grey'); triggerAutoSave({ footerColor: 'grey' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${footerColor === 'grey' ? 'bg-slate-600 text-white' : 'text-slate-600'}`}>Grey</button>
                            <button onClick={() => { setFooterColor('black'); triggerAutoSave({ footerColor: 'black' }); }} className={`px-1.5 py-0.5 text-[10px] font-semibold ${footerColor === 'black' ? 'bg-black text-white' : 'text-slate-600'}`}>Black</button>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span>Document Length: ~{pageCount} {pageCount === 1 ? 'Page' : 'Pages'}</span>
                          <button onClick={toggleFooter} className="text-xs text-slate-400 hover:text-red-500 font-bold">✕</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="status-bar no-print flex h-8 items-center justify-between border-t border-slate-200 bg-white px-4 text-xs font-semibold text-slate-500">
                <div className="flex items-center gap-2">
                  <span>Word Processor Studio</span>
                  {activeReferenceDoc && (
                    <span className="flex items-center gap-1 text-purple-600 font-bold">
                      • Split-Screen Active ({activeReferenceDoc.title})
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span>{pageCount} {pageCount === 1 ? 'Page' : 'Pages'}</span>
                  <span>{wordCount} Words</span>
                  <span>{charCount} Characters</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* --- EXPANDED OPENMOJI + BUILT-IN CARTOON CLIPART MODAL --- */}
      {isClipartModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
          <div className="flex h-[80vh] w-full max-w-3xl flex-col rounded-xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-800">Cartoon Clipart Library (4,000+ Illustrations)</h3>
              </div>
              <button onClick={() => setIsClipartModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-slate-200 px-6 py-3 bg-slate-50">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={clipartSearch}
                  onChange={(e) => setClipartSearch(e.target.value)}
                  placeholder="Search thousands of cartoons (e.g., dinosaur, volcano, microscope, airplane, dog, pizza, castle)..."
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {isLoadingOpenMoji && openMojiCatalog.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-xs text-slate-500">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent mb-2" />
                  Loading cartoon illustration library...
                </div>
              ) : filteredLocalClipart.length === 0 && filteredOpenMoji.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  No cartoon images match "{clipartSearch}".
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {filteredLocalClipart.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => addClipartToSlide(item)}
                      className="flex flex-col items-center rounded-xl border border-slate-200 p-3 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all"
                    >
                      <div className="h-14 w-14 mb-2" dangerouslySetInnerHTML={{ __html: item.svg }} />
                      <span className="text-[11px] font-semibold text-slate-700 text-center line-clamp-1">{item.name}</span>
                    </button>
                  ))}

                  {filteredOpenMoji.map((item) => (
                    <button
                      key={item.hexcode}
                      onClick={() => addOpenMojiToSlide(item)}
                      className="flex flex-col items-center rounded-xl border border-slate-200 p-3 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all"
                    >
                      <img
                        src={`https://cdn.jsdelivr.net/npm/openmoji@15.0.0/color/svg/${item.hexcode}.svg`}
                        alt={item.annotation}
                        loading="lazy"
                        className="h-14 w-14 mb-2 object-contain"
                      />
                      <span className="text-[11px] font-semibold text-slate-700 text-center capitalize line-clamp-1">
                        {item.annotation}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- FULL-SCREEN PRESENTATION MODE --- */}
      {isPresenting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-6">
          <div
            className="relative w-[800px] h-[450px] scale-125 rounded-lg shadow-2xl overflow-hidden"
            style={{ backgroundColor: currentSlide?.background || '#ffffff' }}
          >
            {currentSlide?.elements?.map((el) => (
              <div
                key={el.id}
                style={{
                  position: 'absolute',
                  left: `${el.x}px`,
                  top: `${el.y}px`,
                  width: `${el.width}px`,
                  height: `${el.height}px`
                }}
              >
                {el.type === 'text' ? (
                  <div
                    style={{
                      fontSize: `${el.fontSize}px`,
                      color: el.color,
                      fontWeight: el.bold ? 'bold' : 'normal',
                      textAlign: el.align || 'left',
                      whiteSpace: 'pre-wrap'
                    }}
                    className="p-2"
                  >
                    {el.text}
                  </div>
                ) : el.imageUrl ? (
                  <img
                    src={el.imageUrl}
                    alt={el.name || 'Cartoon illustration'}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: el.svg }} />
                )}
              </div>
            ))}
          </div>

          <div className="fixed bottom-6 flex items-center gap-4 rounded-full bg-slate-800/90 px-5 py-2 text-xs font-semibold text-white shadow-lg">
            <button
              onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
              disabled={activeSlideIndex === 0}
              className="p-1 hover:text-amber-400 disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span>Slide {activeSlideIndex + 1} / {slides.length}</span>
            <button
              onClick={() => setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1))}
              disabled={activeSlideIndex === slides.length - 1}
              className="p-1 hover:text-amber-400 disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <button
              onClick={() => setIsPresenting(false)}
              className="ml-2 rounded-full bg-red-600 px-3 py-1 text-xs hover:bg-red-700"
            >
              Exit (Esc)
            </button>
          </div>
        </div>
      )}

      {/* --- REFERENCE DOCUMENTS FOLDER MODAL --- */}
      {isRefModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
          <div className="flex h-[80vh] w-full max-w-3xl flex-col rounded-xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-purple-600" />
                <h3 className="text-lg font-bold text-slate-800">Classroom Reference Materials Folder</h3>
              </div>
              <button onClick={() => setIsRefModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {referenceDocs.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center text-slate-400">
                  <BookOpen className="h-10 w-10 mb-2 opacity-50" />
                  <p className="text-sm font-medium">No reference documents uploaded yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {referenceDocs.map((docItem) => (
                    <div
                      key={docItem.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 p-4 hover:border-purple-300 hover:bg-purple-50/30 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-700 shrink-0 font-bold text-xs">
                          PDF
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-800">{docItem.title}</h4>
                          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                            <span className="font-semibold text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                              Assignment: {docItem.assignment}
                            </span>
                            <span>•</span>
                            <span>Uploaded: {docItem.dateUploaded}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setActiveReferenceDoc(docItem);
                            setIsRefModalOpen(false);
                          }}
                          className="flex items-center gap-1 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-purple-700 transition-colors"
                        >
                          <Columns className="h-3.5 w-3.5" /> Open in Split-Screen
                        </button>

                        <button
                          onClick={() => {
                            const w = window.open(docItem.fileData);
                            w?.print();
                          }}
                          className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                          <Printer className="h-3.5 w-3.5" /> Print
                        </button>

                        {isTeacher && (
                          <button
                            onClick={(e) => deleteReferenceDoc(docItem, e)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- TEACHER UPLOAD PDF MODAL --- */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-800">Upload Reference Material (PDF)</h3>
              </div>
              <button onClick={() => setIsUploadModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleTeacherUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Document Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 4 Reading Passage"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Relevant Assignment</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. History Essay #2"
                  value={uploadAssignment}
                  onChange={(e) => setUploadAssignment(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Select PDF File</label>
                <input
                  type="file"
                  required
                  accept="application/pdf"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isUploading ? 'Uploading...' : 'Upload to Classroom'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- TEACHER MODE PASSWORD MODAL --- */}
      {isTeacherPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-amber-600" />
                <h3 className="text-base font-bold text-slate-800">Teacher Authentication</h3>
              </div>
              <button
                onClick={() => setIsTeacherPasswordModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {teacherPasswordError && (
              <div className="mb-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-600 border border-red-200">
                {teacherPasswordError}
              </div>
            )}

            <form onSubmit={handleVerifyTeacherPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Passcode</label>
                <div className="relative">
                  <Key className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    autoFocus
                    required
                    placeholder="Enter teacher password"
                    value={teacherPasswordInput}
                    onChange={(e) => {
                      setTeacherPasswordInput(e.target.value);
                      setTeacherPasswordError('');
                    }}
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsTeacherPasswordModalOpen(false)}
                  className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-amber-700"
                >
                  Unlock Mode
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
