import React, { useState, useEffect, useRef } from 'react';
import {
FileText, Plus, Trash2, Printer, Download,
Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
FolderOpen, Check, Palette, Highlighter, Clock, LogOut, Key, Mail,
FileCode, PanelTop, PanelBottom, List, HardDrive, BookOpen, Upload,
X, Columns, Maximize2, Shield, User, Undo, Presentation, Type,
Image as ImageIcon, Search, Play, ChevronLeft, ChevronRight, Move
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
// Built-in Searchable Cartoon Clipart Library (Zero external dependencies)
// ----------------------------------------------------------------------
const CARTOON_CLIPART = [
{
id: 'sun',
name: 'Happy Sun',
tags: 'sun weather space summer sky nature light yellow',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="28" fill="#FACC15" stroke="#CA8A04" stroke-width="4"/><g stroke="#FACC15" stroke-width="6" stroke-linecap="round"><line x1="60" y1="10" x2="60" y2="22"/><line x1="60" y1="98" x2="60" y2="110"/><line x1="10" y1="60" x2="22" y2="60"/><line x1="98" y1="60" x2="110" y2="60"/><line x1="25" y1="25" x2="34" y2="34"/><line x1="86" y1="86" x2="95" y2="95"/><line x1="95" y1="25" x2="86" y2="34"/><line x1="34" y1="86" x2="25" y2="95"/></g><circle cx="51" cy="55" r="3.5" fill="#1E293B"/><circle cx="69" cy="55" r="3.5" fill="#1E293B"/><path d="M50 67 Q60 76 70 67" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/></svg>
},
{
id: 'rocket',
name: 'Space Rocket',
tags: 'rocket space science ship fly star moon',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 12 C40 35 38 65 42 85 L78 85 C82 65 80 35 60 12 Z" fill="#F8FAFC" stroke="#334155" stroke-width="4"/><path d="M60 12 C50 24 46 34 45 40 L75 40 C74 34 70 24 60 12 Z" fill="#EF4444"/><path d="M42 68 L22 88 L42 85 Z" fill="#EF4444" stroke="#334155" stroke-width="3"/><path d="M78 68 L98 88 L78 85 Z" fill="#EF4444" stroke="#334155" stroke-width="3"/><circle cx="60" cy="56" r="11" fill="#38BDF8" stroke="#334155" stroke-width="3"/><path d="M48 85 L60 108 L72 85 Z" fill="#F97316"/></svg>
},
{
id: 'globe',
name: 'Planet Earth',
tags: 'earth world globe geography planet map nature',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="44" fill="#38BDF8" stroke="#0369A1" stroke-width="4"/><path d="M35 35 Q50 28 58 42 T45 65 T30 55 Z" fill="#4ADE80" stroke="#15803D" stroke-width="2"/><path d="M68 45 Q85 40 90 58 T75 82 T65 65 Z" fill="#4ADE80" stroke="#15803D" stroke-width="2"/><path d="M45 80 Q58 75 62 90 L42 92 Z" fill="#4ADE80"/></svg>
},
{
id: 'book',
name: 'Open Book',
tags: 'book read school study library education learn',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M16 32 Q38 24 60 36 Q82 24 104 32 L104 88 Q82 80 60 92 Q38 80 16 88 Z" fill="#FEF9C3" stroke="#854D0E" stroke-width="4" stroke-linejoin="round"/><line x1="60" y1="36" x2="60" y2="92" stroke="#854D0E" stroke-width="4"/><line x1="26" y1="48" x2="50" y2="52" stroke="#A16207" stroke-width="3" stroke-linecap="round"/><line x1="26" y1="62" x2="50" y2="66" stroke="#A16207" stroke-width="3" stroke-linecap="round"/><line x1="70" y1="52" x2="94" y2="48" stroke="#A16207" stroke-width="3" stroke-linecap="round"/><line x1="70" y1="66" x2="94" y2="62" stroke="#A16207" stroke-width="3" stroke-linecap="round"/></svg>
},
{
id: 'lightbulb',
name: 'Idea Lightbulb',
tags: 'idea lightbulb think smart science energy innovation',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M42 74 C30 64 28 42 42 28 C54 16 66 16 78 28 C92 42 90 64 78 74 L74 86 L46 86 Z" fill="#FEF08A" stroke="#CA8A04" stroke-width="4"/><rect x="46" y="86" width="28" height="10" rx="3" fill="#94A3B8" stroke="#334155" stroke-width="3"/><path d="M52 96 L68 96 L64 104 L56 104 Z" fill="#475569"/><path d="M52 58 Q60 44 68 58" fill="none" stroke="#EAB308" stroke-width="4" stroke-linecap="round"/></svg>
},
{
id: 'beaker',
name: 'Science Flask',
tags: 'science chemistry flask beaker lab experiment potion',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M48 20 L72 20 L72 44 L96 92 C98 97 94 102 88 102 L32 102 C26 102 22 97 24 92 L48 44 Z" fill="#E0F2FE" stroke="#0284C7" stroke-width="4" stroke-linejoin="round"/><path d="M34 74 L86 74 L94 92 C95 96 92 99 88 99 L32 99 C28 99 25 96 26 92 Z" fill="#A855F7"/><circle cx="52" cy="86" r="4" fill="#F3E8FF"/><circle cx="68" cy="82" r="3" fill="#F3E8FF"/><circle cx="60" cy="60" r="4" fill="#38BDF8"/></svg>
},
{
id: 'tree',
name: 'Green Tree',
tags: 'tree forest nature plant environment leaf wood',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="52" y="72" width="16" height="34" rx="2" fill="#92400E" stroke="#451A03" stroke-width="3"/><circle cx="60" cy="44" r="26" fill="#22C55E" stroke="#15803D" stroke-width="4"/><circle cx="40" cy="58" r="20" fill="#4ADE80" stroke="#15803D" stroke-width="4"/><circle cx="80" cy="58" r="20" fill="#4ADE80" stroke="#15803D" stroke-width="4"/></svg>
},
{
id: 'cat',
name: 'Cartoon Cat',
tags: 'cat pet animal cute kitten mammal',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><polygon points="30,48 26,18 52,34" fill="#FB923C" stroke="#7C2D12" stroke-width="4" stroke-linejoin="round"/><polygon points="90,48 94,18 68,34" fill="#FB923C" stroke="#7C2D12" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="66" r="36" fill="#FDBA74" stroke="#7C2D12" stroke-width="4"/><circle cx="47" cy="60" r="4.5" fill="#1E293B"/><circle cx="73" cy="60" r="4.5" fill="#1E293B"/><polygon points="56,70 64,70 60,75" fill="#F43F5E"/><path d="M50 80 Q60 88 60 75 Q60 88 70 80" fill="none" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/><line x1="16" y1="66" x2="34" y2="68" stroke="#7C2D12" stroke-width="2.5"/><line x1="86" y1="68" x2="104" y2="66" stroke="#7C2D12" stroke-width="2.5"/></svg>
},
{
id: 'star',
name: 'Gold Star',
tags: 'star award gold winner space shape favorite',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><polygon points="60,12 74,42 106,46 82,68 88,100 60,84 32,100 38,68 14,46 46,42" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/></svg>
},
{
id: 'trophy',
name: 'Winner Trophy',
tags: 'trophy win award sports champion gold cup',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M36 24 L84 24 L78 62 C76 74 44 74 42 62 Z" fill="#FACC15" stroke="#B45309" stroke-width="4"/><path d="M36 32 L20 32 C16 32 16 52 38 54" fill="none" stroke="#B45309" stroke-width="4"/><path d="M84 32 L100 32 C104 32 104 52 82 54" fill="none" stroke="#B45309" stroke-width="4"/><rect x="54" y="70" width="12" height="20" fill="#EAB308" stroke="#B45309" stroke-width="3"/><rect x="38" y="90" width="44" height="12" rx="3" fill="#78350F"/></svg>
},
{
id: 'apple',
name: 'Red Apple',
tags: 'apple fruit food teacher school healthy red',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 36 C42 26 22 40 24 66 C26 90 46 102 60 96 C74 102 94 90 96 66 C98 40 78 26 60 36 Z" fill="#EF4444" stroke="#991B1B" stroke-width="4"/><path d="M60 36 Q62 20 70 16" fill="none" stroke="#78350F" stroke-width="4" stroke-linecap="round"/><path d="M62 26 Q78 18 82 30 Q70 36 62 26 Z" fill="#22C55E" stroke="#15803D" stroke-width="2"/></svg>
},
{
id: 'castle',
name: 'History Castle',
tags: 'castle history medieval king queen fort building',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="24" y="46" width="72" height="56" fill="#CBD5E1" stroke="#334155" stroke-width="4"/><rect x="20" y="34" width="16" height="14" fill="#94A3B8" stroke="#334155" stroke-width="3"/><rect x="52" y="34" width="16" height="14" fill="#94A3B8" stroke="#334155" stroke-width="3"/><rect x="84" y="34" width="16" height="14" fill="#94A3B8" stroke="#334155" stroke-width="3"/><path d="M48 102 L48 74 C48 64 72 64 72 74 L72 102 Z" fill="#78350F" stroke="#334155" stroke-width="3"/></svg>
},
{
id: 'cloud',
name: 'Fluffy Cloud',
tags: 'cloud weather sky rain water air white',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M32 84 L88 84 C100 84 106 74 104 62 C102 52 92 46 82 48 C78 32 58 26 44 38 C36 44 34 52 34 56 C22 56 16 66 18 76 C20 82 26 84 32 84 Z" fill="#F1F5F9" stroke="#64748B" stroke-width="4" stroke-linejoin="round"/></svg>
},
{
id: 'robot',
name: 'Friendly Robot',
tags: 'robot technology computer ai future machine',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><line x1="60" y1="14" x2="60" y2="30" stroke="#475569" stroke-width="4"/><circle cx="60" cy="12" r="5" fill="#EF4444"/><rect x="28" y="30" width="64" height="58" rx="12" fill="#94A3B8" stroke="#1E293B" stroke-width="4"/><circle cx="46" cy="52" r="7" fill="#38BDF8" stroke="#1E293B" stroke-width="2.5"/><circle cx="74" cy="52" r="7" fill="#38BDF8" stroke="#1E293B" stroke-width="2.5"/><rect x="44" y="70" width="32" height="8" rx="4" fill="#1E293B"/></svg>
},
{
id: 'pencil',
name: 'Yellow Pencil',
tags: 'pencil write draw school art tool note',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(45 60 60)"><rect x="48" y="24" width="24" height="64" fill="#FACC15" stroke="#854D0E" stroke-width="3"/><rect x="48" y="14" width="24" height="12" rx="2" fill="#F472B6" stroke="#854D0E" stroke-width="3"/><polygon points="48,88 72,88 60,108" fill="#FDE68A" stroke="#854D0E" stroke-width="3"/><polygon points="56,101 64,101 60,108" fill="#1E293B"/></g></svg>
},
{
id: 'dino',
name: 'Friendly Dinosaur',
tags: 'dinosaur dino animal prehistoric green reptile',
svg: <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M24 88 C24 62 42 54 58 54 L58 28 C58 18 82 18 86 30 L88 42 L72 44 L72 78 L86 88 L86 98 L32 98 L32 88 Z" fill="#4ADE80" stroke="#15803D" stroke-width="4" stroke-linejoin="round"/><circle cx="74" cy="28" r="3.5" fill="#1E293B"/><polygon points="50,54 58,46 58,54" fill="#FACC15"/><polygon points="38,58 46,50 48,56" fill="#FACC15"/></svg>
}
];

export default function App() {
const [user, setUser] = useState(null);
const [authLoading, setAuthLoading] = useState(true);

// Auth State
const [isRegistering, setIsRegistering] = useState(false);
const [authEmail, setAuthEmail] = useState('');
const [authPassword, setAuthPassword] = useState('');
const [authError, setAuthError] = useState('');

// Teacher Authentication & Role State
const [isTeacher, setIsTeacher] = useState(false);
const [isTeacherPasswordModalOpen, setIsTeacherPasswordModalOpen] = useState(false);
const [teacherPasswordInput, setTeacherPasswordInput] = useState('');
const [teacherPasswordError, setTeacherPasswordError] = useState('');

// Documents & Presentations State
const [documents, setDocuments] = useState([]);
const [currentDocId, setCurrentDocId] = useState(null);
const [docType, setDocType] = useState('document'); // 'document' | 'slideshow'
const [title, setTitle] = useState('Untitled Document');
const [saveStatus, setSaveStatus] = useState('Saved');
const [isSidebarOpen, setIsSidebarOpen] = useState(true);

// Word Processor Header & Footer Configuration State
const [showHeader, setShowHeader] = useState(true);
const [showFooter, setShowFooter] = useState(true);
const [headerText, setHeaderText] = useState('DOCUMENT HEADER\nSecond Line Header');
const [footerText, setFooterText] = useState('Document Footer\nPage Information');
const [headerColor, setHeaderColor] = useState('grey');
const [footerColor, setFooterColor] = useState('grey');
const [headerAlign, setHeaderAlign] = useState('center');
const [footerAlign, setFooterAlign] = useState('center');

// Word Processor Stats & Formatting State
const [activeFormats, setActiveFormats] = useState({ bold: false, italic: false, underline: false, align: 'left' });
const [fontFamily, setFontFamily] = useState('Arial');
const [fontSize, setFontSize] = useState('3');
const [lineSpacing, setLineSpacing] = useState('1.15');
const [textColor, setTextColor] = useState('#000000');
const [highlightColor, setHighlightColor] = useState('#ffffff');
const [wordCount, setWordCount] = useState(0);
const [charCount, setCharCount] = useState(0);
const [pageCount, setPageCount] = useState(1);

// Slideshow Editor State
const [slides, setSlides] = useState([
{
id: 'slide_1',
background: '#ffffff',
elements: [
{ id: 'el_1', type: 'text', text: 'Click to edit presentation title', x: 80, y: 140, width: 640, fontSize: 36, color: '#1e293b', bold: true, align: 'center' },
{ id: 'el_2', type: 'text', text: 'Subtitle or Student Name', x: 160, y: 230, width: 480, fontSize: 20, color: '#64748b', bold: false, align: 'center' }
]
}
]);
const [activeSlideIndex, setActiveSlideIndex] = useState(0);
const [selectedElementId, setSelectedElementId] = useState(null);
const [draggingElement, setDraggingElement] = useState(null); // { id, offsetX, offsetY }
const [resizingElement, setResizingElement] = useState(null); // { id, startX, startWidth }
const [isClipartModalOpen, setIsClipartModalOpen] = useState(false);
const [clipartSearch, setClipartSearch] = useState('');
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
const slideCanvasRef = useRef(null);
const saveTimeoutRef = useRef(null);

// Auth Listener
useEffect(() => {
const unsubscribe = onAuthStateChanged(auth, (usr) => {
setUser(usr);
setAuthLoading(false);
});
return () => unsubscribe();
}, []);

// Sync User's Documents & Slideshows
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
    createNewDocument('document');
  }
});

return () => unsubscribe();


}, [user, currentDocId]);

// Sync Shared Classroom Reference Materials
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

// Draggable Split Screen Mouse Events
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

// Keyboard navigation during Presentation Mode
useEffect(() => {
if (!isPresenting) return;
const handleKey = (e) => {
if (e.key === 'ArrowRight' || e.key === ' ') {
setActiveSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
} else if (e.key === 'ArrowLeft') {
setActiveSlideIndex((prev) => Math.max(0, prev - 1));
} else if (e.key === 'Escape') {
setIsPresenting(false);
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

// Teacher Mode Access Control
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

// Document & Slideshow Load/Create Operations
const loadDocument = (docItem) => {
setCurrentDocId(docItem.id);
const type = docItem.type || 'document';
setDocType(type);
setTitle(docItem.title || (type === 'slideshow' ? 'Untitled Presentation' : 'Untitled Document'));
setSelectedElementId(null);

if (type === 'slideshow') {
  const loadedSlides = docItem.slides && docItem.slides.length > 0 ? docItem.slides : [
    {
      id: 'slide_1',
      background: '#ffffff',
      elements: [
        { id: 'el_1', type: 'text', text: 'Click to edit presentation title', x: 80, y: 140, width: 640, fontSize: 36, color: '#1e293b', bold: true, align: 'center' }
      ]
    }
  ];
  setSlides(loadedSlides);
  setActiveSlideIndex(0);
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

const createNewDocument = async (type = 'document') => {
if (!user || !db) return;
const newDocId = (type === 'slideshow' ? 'deck_' : 'doc_') + Date.now();

let newDocData;
if (type === 'slideshow') {
  const initialSlides = [
    {
      id: 'slide_' + Date.now(),
      background: '#ffffff',
      elements: [
        { id: 'el_1', type: 'text', text: 'Presentation Title', x: 80, y: 140, width: 640, fontSize: 38, color: '#1e293b', bold: true, align: 'center' },
        { id: 'el_2', type: 'text', text: 'Click to add subtitle or name', x: 160, y: 230, width: 480, fontSize: 20, color: '#64748b', bold: false, align: 'center' }
      ]
    }
  ];
  newDocData = {
    type: 'slideshow',
    title: 'Untitled Presentation',
    slides: initialSlides,
    updatedAt: new Date()
  };
  setSlides(initialSlides);
  setActiveSlideIndex(0);
  setSelectedElementId(null);
} else {
  const initialContent = '<p>Start typing here...</p>';
  newDocData = {
    type: 'document',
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

try {
  await setDoc(doc(db, 'users', user.uid, 'documents', newDocId), newDocData);
  setCurrentDocId(newDocId);
  setDocType(type);
  setTitle(newDocData.title);
  setSaveStatus('Saved');
} catch (err) {
  console.error("Failed to create item:", err);
}


};

const deleteDocument = async (docId, e) => {
e.stopPropagation();
if (!user || !db) return;
if (!window.confirm("Are you sure you want to delete this file? This action cannot be undone.")) {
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
    const activeType = overrides.type || docType;
    if (activeType === 'slideshow') {
      await setDoc(doc(db, 'users', user.uid, 'documents', currentDocId), {
        type: 'slideshow',
        title: overrides.title !== undefined ? overrides.title : title,
        slides: overrides.slides !== undefined ? overrides.slides : slides,
        updatedAt: new Date()
      }, { merge: true });
    } else {
      const contentHtml = editorRef.current ? editorRef.current.innerHTML : '';
      await setDoc(doc(db, 'users', user.uid, 'documents', currentDocId), {
        type: 'document',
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
}, 1000);


};

// ----------------------------------------------------------------------
// Slideshow Studio Handlers
// ----------------------------------------------------------------------
const currentSlide = slides[activeSlideIndex] || slides[0];
const selectedElement = currentSlide?.elements?.find((el) => el.id === selectedElementId);

const updateSlidesState = (updatedSlides) => {
setSlides(updatedSlides);
triggerAutoSave({ type: 'slideshow', slides: updatedSlides });
};

const addSlide = () => {
const newSlide = {
id: 'slide_' + Date.now(),
background: '#ffffff',
elements: [
{ id: 'el_' + Date.now(), type: 'text', text: 'Slide Heading', x: 60, y: 40, width: 680, fontSize: 32, color: '#1e293b', bold: true, align: 'left' }
]
};
const updated = [...slides, newSlide];
updateSlidesState(updated);
setActiveSlideIndex(updated.length - 1);
setSelectedElementId(null);
};

const deleteSlide = (index, e) => {
if (e) e.stopPropagation();
if (slides.length <= 1) {
alert("A presentation must contain at least one slide.");
return;
}
if (!window.confirm("Delete this slide?")) return;
const updated = slides.filter((_, idx) => idx !== index);
updateSlidesState(updated);
setActiveSlideIndex(Math.max(0, Math.min(activeSlideIndex, updated.length - 1)));
setSelectedElementId(null);
};

const addTextBoxToSlide = () => {
const newEl = {
id: 'el_' + Date.now(),
type: 'text',
text: 'Double-click or type text here',
x: 120,
y: 160,
width: 340,
fontSize: 20,
color: '#1e293b',
bold: false,
align: 'left'
};
const updated = slides.map((s, idx) =>
idx === activeSlideIndex ? { ...s, elements: [...s.elements, newEl] } : s
);
updateSlidesState(updated);
setSelectedElementId(newEl.id);
};

const addClipartToSlide = (clipItem) => {
const newEl = {
id: 'el_' + Date.now(),
type: 'image',
clipId: clipItem.id,
name: clipItem.name,
svg: clipItem.svg,
x: 280,
y: 140,
width: 160
};
const updated = slides.map((s, idx) =>
idx === activeSlideIndex ? { ...s, elements: [...s.elements, newEl] } : s
);
updateSlidesState(updated);
setSelectedElementId(newEl.id);
setIsClipartModalOpen(false);
};

const updateSlideElement = (elId, changes) => {
const updated = slides.map((s, idx) => {
if (idx !== activeSlideIndex) return s;
return {
...s,
elements: s.elements.map((el) => (el.id === elId ? { ...el, ...changes } : el))
};
});
updateSlidesState(updated);
};

const deleteSlideElement = (elId) => {
const updated = slides.map((s, idx) => {
if (idx !== activeSlideIndex) return s;
return {
...s,
elements: s.elements.filter((el) => el.id !== elId)
};
});
updateSlidesState(updated);
if (selectedElementId === elId) setSelectedElementId(null);
};

const changeSlideBackground = (color) => {
const updated = slides.map((s, idx) =>
idx === activeSlideIndex ? { ...s, background: color } : s
);
updateSlidesState(updated);
};

// Dragging & Resizing Canvas Elements
const handleCanvasMouseMove = (e) => {
if (!slideCanvasRef.current) return;
const rect = slideCanvasRef.current.getBoundingClientRect();

if (draggingElement) {
  const newX = Math.max(0, Math.min(rect.width - 40, e.clientX - rect.left - draggingElement.offsetX));
  const newY = Math.max(0, Math.min(rect.height - 30, e.clientY - rect.top - draggingElement.offsetY));
  updateSlideElement(draggingElement.id, { x: Math.round(newX), y: Math.round(newY) });
} else if (resizingElement) {
  const deltaX = e.clientX - resizingElement.startX;
  const newWidth = Math.max(60, Math.min(760, resizingElement.startWidth + deltaX));
  updateSlideElement(resizingElement.id, { width: Math.round(newWidth) });
}


};

const handleCanvasMouseUp = () => {
if (draggingElement) setDraggingElement(null);
if (resizingElement) setResizingElement(null);
};

// ----------------------------------------------------------------------
// Word Processor Stats & Formatting Handlers
// ----------------------------------------------------------------------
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
executeCommand('insertHTML', '    ');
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

// Teacher Reference PDF Upload
const handleTeacherUpload = async (e) => {
e.preventDefault();
if (!uploadFile || !uploadTitle || !uploadAssignment) {
alert("Please fill out all fields and select a PDF file.");
return;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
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
      alert("Upload failed. Verify Firebase Storage is configured and rules are published.");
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
    await deleteObject(fileRef).catch((err) => {
      console.warn("Storage cleanup skipped or file not found:", err);
    });
  }

  if (activeReferenceDoc?.id === docId) {
    setActiveReferenceDoc(null);
  }
} catch (err) {
  console.error("Delete failed:", err);
  alert("Failed to delete reference document. Check Firestore permissions.");
}


};

// USB / Disk Save Operations
const handleSaveToUSB = async (format = 'wpdoc') => {
const rawContent = editorRef.current ? editorRef.current.innerHTML : '';
const safeTitle = title || 'document';
let filePayload = '';
let mimeType = 'text/plain';
let fileExtension = format;

if (docType === 'slideshow') {
  mimeType = 'application/json';
  fileExtension = 'wpslides';
  filePayload = JSON.stringify({
    type: 'slideshow',
    title: safeTitle,
    slides,
    savedAt: new Date().toISOString()
  }, null, 2);
} else if (format === 'doc') {
  mimeType = 'application/msword';
  fileExtension = 'doc';
  filePayload = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>${safeTitle}</title>
      <style>
        body { font-family: ${fontFamily || 'Arial'}, sans-serif; font-size: 11pt; line-height: ${lineSpacing || 1.15}; }
        .header { text-align: ${headerAlign}; color: ${headerColor === 'black' ? '#000' : '#666'}; font-size: 9pt; border-bottom: 1px solid #ddd; margin-bottom: 20px; white-space: pre-wrap; }
        .footer { text-align: ${footerAlign}; color: ${footerColor === 'black' ? '#000' : '#666'}; font-size: 9pt; border-top: 1px solid #ddd; margin-top: 20px; white-space: pre-wrap; }
      </style>
    </head>
    <body>
      ${showHeader && headerText ? `<div class="header">${headerText}</div>` : ''}
      ${rawContent}
      ${showFooter && footerText ? `<div class="footer">${footerText}</div>` : ''}
    </body>
    </html>
  `;
} else if (format === 'txt') {
  mimeType = 'text/plain';
  fileExtension = 'txt';
  const temp = document.createElement('div');
  temp.innerHTML = rawContent;
  const plainText = temp.innerText || temp.textContent || '';
  
  filePayload = [
    showHeader && headerText ? `--- HEADER ---\n${headerText}\n\n` : '',
    plainText,
    showFooter && footerText ? `\n\n--- FOOTER ---\n${footerText}` : ''
  ].join('');
} else {
  mimeType = 'application/json';
  fileExtension = 'wpdoc';
  filePayload = JSON.stringify({
    type: 'document',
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

if (window.showSaveFilePicker) {
  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: `${safeTitle}.${fileExtension}`,
      types: [{
        description: `Project File (*.${fileExtension})`,
        accept: { [mimeType]: [`.${fileExtension}`] },
      }],
    });
    const writable = await handle.createWritable();
    await writable.write(filePayload);
    await writable.close();
    setSaveStatus(`Saved as .${fileExtension}`);
  } catch (err) {
    if (err.name !== 'AbortError') console.error('Save error:', err);
  }
} else {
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
}


};

// USB / Disk Open Operations
const handleOpenFromUSB = async () => {
if (window.showOpenFilePicker) {
try {
const [handle] = await window.showOpenFilePicker({
types: [{
description: 'Supported Documents (*.wpdoc, *.wpslides, *.docx, *.html, *.txt)',
accept: {
'application/json': ['.wpdoc', '.wpslides', '.json'],
'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
'text/html': ['.html', '.htm'],
'text/plain': ['.txt']
},
}],
});
const file = await handle.getFile();
await parseAndLoadFile(file);
} catch (err) {
if (err.name !== 'AbortError') console.error('Failed to open file:', err);
}
} else {
const input = document.createElement('input');
input.type = 'file';
input.accept = '.wpdoc,.wpslides,.json,.docx,.html,.htm,.txt';
input.onchange = async (e) => {
const file = e.target.files[0];
if (file) await parseAndLoadFile(file);
};
input.click();
}
};

const parseAndLoadFile = async (file) => {
const fileName = file.name || 'Imported File';
const cleanTitle = fileName.replace(/.[^/.]+$/, "");
const ext = fileName.split('.').pop().toLowerCase();

try {
  if (ext === 'docx') {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.convertToHtml({ arrayBuffer });
    setDocType('document');
    applyDocumentContent(cleanTitle, result.value || '<p></p>');
    setSaveStatus(`Loaded ${fileName}`);
    return;
  }

  if (ext === 'txt') {
    const text = await file.text();
    const formattedHtml = text.split(/\r?\n/).map(line => `<p>${line.trim() ? line : '&nbsp;'}</p>`).join('');
    setDocType('document');
    applyDocumentContent(cleanTitle, formattedHtml);
    setSaveStatus(`Loaded ${fileName}`);
    return;
  }

  const rawText = await file.text();
  try {
    const data = JSON.parse(rawText);
    if (data.type === 'slideshow' && Array.isArray(data.slides)) {
      setDocType('slideshow');
      setTitle(data.title || cleanTitle);
      setSlides(data.slides);
      setActiveSlideIndex(0);
      triggerAutoSave({ type: 'slideshow', title: data.title || cleanTitle, slides: data.slides });
      setSaveStatus(`Loaded ${fileName}`);
      return;
    }

    setDocType('document');
    setTitle(data.title || cleanTitle);
    setHeaderText(data.headerText || '');
    setFooterText(data.footerText || '');
    setShowHeader(data.showHeader !== undefined ? data.showHeader : true);
    setShowFooter(data.showFooter !== undefined ? data.showFooter : true);
    setHeaderColor(data.headerColor || 'grey');
    setFooterColor(data.footerColor || 'grey');
    setHeaderAlign(data.headerAlign || 'center');
    setFooterAlign(data.footerAlign || 'center');

    if (editorRef.current) editorRef.current.innerHTML = data.content || '<p></p>';
    updateStats(data.content || '');
    triggerAutoSave(data);
    setSaveStatus(`Loaded ${fileName}`);
  } catch {
    setDocType('document');
    applyDocumentContent(cleanTitle, `<p>${rawText}</p>`);
    setSaveStatus(`Loaded ${fileName}`);
  }
} catch (err) {
  console.error('File parsing error:', err);
  alert(`Could not open ${fileName}.`);
}


};

const applyDocumentContent = (newTitle, newContent) => {
setTitle(newTitle);
if (editorRef.current) editorRef.current.innerHTML = newContent;
updateStats(newContent);
triggerAutoSave({ type: 'document', title: newTitle, content: newContent });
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

// Filtered Cartoon Clipart
const filteredClipart = CARTOON_CLIPART.filter((item) => {
const q = clipartSearch.toLowerCase().trim();
if (!q) return true;
return item.name.toLowerCase().includes(q) || item.tags.toLowerCase().includes(q);
});

if (authLoading) {
return (



);
}

// Auth Screen
if (!user) {
return (






Classroom Studio


      <h2 className="text-center text-sm font-semibold text-slate-500 mb-6">
        {isRegistering ? 'Create a new account' : 'Sign in to access your documents & slides'}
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

{`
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
      header, sidebar, .no-print, .toolbar-container, .status-bar, .split-pane-left { 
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
        top: 0;
        left: 0;
        right: 0;
        border-bottom: 1px solid #e2e8f0;
        font-size: 9pt;
        padding-bottom: 4px;
        white-space: pre-wrap;
      }

      .print-footer-fixed {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        border-top: 1px solid #e2e8f0;
        font-size: 9pt;
        padding-top: 4px;
        white-space: pre-wrap;
      }

      .print-slide-page {
        page-break-after: always;
        border: 1px solid #cbd5e1;
        margin-bottom: 24px;
      }
    }
  `}</style>

  {/* Printable View (Supports both Word Document & Slideshow Deck) */}
  <div className="hidden print:block w-full">
    {docType === 'slideshow' ? (
      <div className="space-y-6">
        {slides.map((s) => (
          <div
            key={s.id}
            className="print-slide-page relative mx-auto overflow-hidden"
            style={{ width: '800px', height: '450px', backgroundColor: s.background || '#ffffff' }}
          >
            {s.elements.map((el) => (
              <div
                key={el.id}
                style={{
                  position: 'absolute',
                  left: `${el.x}px`,
                  top: `${el.y}px`,
                  width: `${el.width}px`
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
                  >
                    {el.text}
                  </div>
                ) : (
                  <div dangerouslySetInnerHTML={{ __html: el.svg }} className="w-full h-auto" />
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    ) : (
      <table className="w-full">
        {showHeader && (
          <thead>
            <tr>
              <td>
                <div className="print-header-spacer" />
                <div 
                  className="print-header-fixed"
                  style={{
                    textAlign: headerAlign,
                    color: headerColor === 'black' ? '#000000' : '#64748b'
                  }}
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
                  style={{
                    textAlign: footerAlign,
                    color: footerColor === 'black' ? '#000000' : '#64748b'
                  }}
                >
                  {footerText}
                </div>
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    )}
  </div>

  {/* Screen Header */}
  <header className="no-print flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm z-20">
    <div className="flex items-center gap-3">
      <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" title="Toggle Sidebar">
        <FolderOpen className="h-5 w-5" />
      </button>
      <div className="flex items-center gap-2">
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg text-white font-bold shadow-md ${docType === 'slideshow' ? 'bg-orange-500' : 'bg-blue-600'}`}>
          {docType === 'slideshow' ? <Presentation className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
        </div>
        <div className="flex flex-col">
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            className="h-7 w-64 rounded border border-transparent px-1.5 text-base font-semibold text-slate-800 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:outline-none"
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
    <div className="flex items-center gap-2.5">
      {/* Reference Materials Folder */}
      <button 
        onClick={() => setIsRefModalOpen(true)}
        className="flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 shadow-sm hover:bg-purple-100 transition-colors"
        title="Open Document Folder for Assignment References"
      >
        <BookOpen className="h-4 w-4 text-purple-600" /> Reference Documents ({referenceDocs.length})
      </button>

      {/* Teacher Upload PDF Button */}
      {isTeacher && (
        <button 
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm hover:bg-emerald-100 transition-colors"
          title="Upload reference PDF for students"
        >
          <Upload className="h-4 w-4 text-emerald-600" /> Upload Reference PDF
        </button>
      )}

      <div className="h-5 w-[1px] bg-slate-200 mx-1" />

      {/* Present Button when editing a slideshow */}
      {docType === 'slideshow' && (
        <button 
          onClick={() => { setSelectedElementId(null); setIsPresenting(true); }}
          className="flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-orange-600 transition-colors"
        >
          <Play className="h-3.5 w-3.5" /> Present
        </button>
      )}

      {/* Print Button */}
      <button onClick={handlePrint} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
        <Printer className="h-4 w-4 text-slate-500" /> Print
      </button>

      {/* USB / Disk Open */}
      <button 
        onClick={handleOpenFromUSB} 
        className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        title="Open from USB drive or local disk"
      >
        <FolderOpen className="h-4 w-4 text-slate-500" /> Open USB
      </button>

      {/* USB / Disk Save Dropdown */}
      <div className="relative group">
        <button 
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          title="Save to USB drive or local disk"
        >
          <HardDrive className="h-4 w-4 text-slate-500" /> Save USB
        </button>
        <div className="absolute left-0 top-full mt-1 hidden w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg group-hover:block z-30">
          {docType === 'slideshow' ? (
            <button onClick={() => handleSaveToUSB('wpslides')} className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <Presentation className="h-4 w-4 text-orange-500" /> Slideshow File (.wpslides)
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
                <HardDrive className="h-4 w-4 text-emerald-600" /> Full Project (.wpdoc)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Teacher/Student Role Switcher */}
      <button 
        onClick={handleTeacherModeToggle}
        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${isTeacher ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
        title={isTeacher ? "Switch to Student Mode" : "Unlock Teacher Mode (Password Required)"}
      >
        {isTeacher ? <Shield className="h-3.5 w-3.5 text-amber-600" /> : <User className="h-3.5 w-3.5 text-slate-500" />}
        {isTeacher ? 'Teacher Mode' : 'Student Mode'}
      </button>

      {/* User Profile / Logout */}
      <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
        <span className="text-xs font-semibold text-slate-600">{user.email}</span>
        <button onClick={handleLogout} className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  </header>

  {/* Main Workspace */}
  <div className="main-workspace flex flex-1 overflow-hidden relative">
    {/* Document & Presentation Sidebar */}
    <aside className={`no-print flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}`}>
      <div className="flex h-full flex-col p-3 overflow-hidden">
        <div className="grid grid-cols-2 gap-1.5 shrink-0 mb-3">
          <button 
            onClick={() => createNewDocument('document')} 
            className="flex items-center justify-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            title="Create a new Word Document"
          >
            <FileText className="h-3.5 w-3.5" /> + Doc
          </button>
          <button 
            onClick={() => createNewDocument('slideshow')} 
            className="flex items-center justify-center gap-1 rounded-lg bg-orange-50 border border-orange-200 px-2 py-2 text-xs font-semibold text-orange-700 hover:bg-orange-100"
            title="Create a new Slideshow Presentation"
          >
            <Presentation className="h-3.5 w-3.5" /> + Slides
          </button>
        </div>
        
        <div className="shrink-0 text-xs font-bold uppercase text-slate-400 mb-2">My Files ({documents.length})</div>
        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {documents.map((docItem) => {
            const isSlide = docItem.type === 'slideshow';
            const isActive = currentDocId === docItem.id;
            return (
              <div
                key={docItem.id}
                onClick={() => loadDocument(docItem)}
                className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium cursor-pointer ${
                  isActive 
                    ? (isSlide ? 'bg-orange-500 text-white' : 'bg-blue-600 text-white') 
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {isSlide 
                    ? <Presentation className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-white' : 'text-orange-500'}`} /> 
                    : <FileText className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-white' : 'text-blue-500'}`} />
                  }
                  <span className="truncate">{docItem.title || 'Untitled'}</span>
                </div>
                <button onClick={(e) => deleteDocument(docItem.id, e)} className="p-1 opacity-70 hover:opacity-100">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </aside>

    {/* SPLIT PANE LEFT: Resizable Embedded PDF Reference Viewer */}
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
                title="Print this reference document"
              >
                <Printer className="h-3.5 w-3.5" /> Print PDF
              </button>
              <button 
                onClick={() => setActiveReferenceDoc(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                title="Close Reference Document"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 bg-slate-700">
            {isDraggingSplit && (
              <div className="absolute inset-0 z-20 bg-transparent cursor-col-resize" />
            )}
            <iframe
              src={`${activeReferenceDoc.fileData}#toolbar=1&navpanes=0`}
              className="h-full w-full border-none"
              title="Reference PDF Viewer"
            />
          </div>
        </div>

        {/* DRAGGABLE RESIZE GUTTER */}
        <div
          onMouseDown={() => setIsDraggingSplit(true)}
          className="no-print relative flex w-2 cursor-col-resize items-center justify-center bg-slate-300 hover:bg-purple-500 active:bg-purple-600 transition-colors z-30 select-none group"
          title="Drag left or right to resize panes"
        >
          <div className="h-8 w-1 rounded-full bg-slate-400 group-hover:bg-white" />
        </div>
      </>
    )}

    {/* SPLIT PANE RIGHT: Active Editor (Word Processor OR Slideshow Studio) */}
    <div 
      className="main-content flex flex-1 flex-col overflow-hidden bg-slate-200 print:hidden"
      style={activeReferenceDoc ? { width: `${100 - splitWidth}%` } : { width: '100%' }}
    >
      {docType === 'slideshow' ? (
        /* ====================================================================
           SLIDESHOW PRESENTATION EDITOR
           ==================================================================== */
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Slideshow Toolbar */}
          <div className="toolbar-container no-print flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-2 shadow-sm z-10">
            <button
              onClick={addSlide}
              className="flex items-center gap-1 rounded-lg bg-orange-50 border border-orange-200 px-2.5 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100"
            >
              <Plus className="h-3.5 w-3.5" /> Add Slide
            </button>

            <button
              onClick={addTextBoxToSlide}
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Type className="h-3.5 w-3.5 text-blue-600" /> Add Text Box
            </button>

            <button
              onClick={() => { setClipartSearch(''); setIsClipartModalOpen(true); }}
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <ImageIcon className="h-3.5 w-3.5 text-emerald-600" /> Cartoon Clipart
            </button>

            <div className="h-5 w-[1px] bg-slate-200 mx-1" />

            {/* Slide Background Color */}
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer" title="Slide Background Color">
              <span>Slide Color:</span>
              <input
                type="color"
                value={currentSlide?.background || '#ffffff'}
                onChange={(e) => changeSlideBackground(e.target.value)}
                className="h-6 w-6 cursor-pointer rounded border border-slate-300 bg-transparent"
              />
            </label>

            {/* Contextual Controls for Selected Element */}
            {selectedElement && (
              <>
                <div className="h-5 w-[1px] bg-slate-200 mx-1" />
                {selectedElement.type === 'text' && (
                  <div className="flex items-center gap-1.5">
                    <select
                      value={selectedElement.fontSize}
                      onChange={(e) => updateSlideElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                      className="h-7 rounded border border-slate-200 bg-slate-50 px-1.5 text-xs font-medium text-slate-700"
                      title="Text Size"
                    >
                      <option value={14}>14 px</option>
                      <option value={18}>18 px</option>
                      <option value={24}>24 px</option>
                      <option value={32}>32 px</option>
                      <option value={40}>40 px</option>
                      <option value={54}>54 px</option>
                    </select>

                    <button
                      onClick={() => updateSlideElement(selectedElement.id, { bold: !selectedElement.bold })}
                      className={`p-1 rounded border ${selectedElement.bold ? 'bg-slate-200 border-slate-300 text-blue-600' : 'border-transparent hover:bg-slate-100'}`}
                      title="Bold"
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </button>

                    <button
                      onClick={() => updateSlideElement(selectedElement.id, { align: 'left' })}
                      className={`p-1 rounded ${selectedElement.align === 'left' ? 'bg-slate-200 text-blue-600' : 'hover:bg-slate-100'}`}
                    >
                      <AlignLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => updateSlideElement(selectedElement.id, { align: 'center' })}
                      className={`p-1 rounded ${selectedElement.align === 'center' ? 'bg-slate-200 text-blue-600' : 'hover:bg-slate-100'}`}
                    >
                      <AlignCenter className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => updateSlideElement(selectedElement.id, { align: 'right' })}
                      className={`p-1 rounded ${selectedElement.align === 'right' ? 'bg-slate-200 text-blue-600' : 'hover:bg-slate-100'}`}
                    >
                      <AlignRight className="h-3.5 w-3.5" />
                    </button>

                    <input
                      type="color"
                      value={selectedElement.color || '#1e293b'}
                      onChange={(e) => updateSlideElement(selectedElement.id, { color: e.target.value })}
                      className="h-6 w-6 cursor-pointer border-none bg-transparent"
                      title="Text Color"
                    />
                  </div>
                )}

                <button
                  onClick={() => deleteSlideElement(selectedElement.id)}
                  className="flex items-center gap-1 rounded bg-red-50 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
                  title="Delete Selected Item"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove Item
                </button>
              </>
            )}
          </div>

          {/* Slide Filmstrip + Interactive Slide Canvas */}
          <div className="flex flex-1 overflow-hidden">
            {/* Left Slide Filmstrip */}
            <div className="w-44 shrink-0 border-r border-slate-300 bg-slate-100 p-3 overflow-y-auto space-y-3">
              {slides.map((s, idx) => (
                <div
                  key={s.id}
                  onClick={() => { setActiveSlideIndex(idx); setSelectedElementId(null); }}
                  className={`group relative cursor-pointer rounded-lg border-2 p-1.5 transition-all ${
                    idx === activeSlideIndex ? 'border-orange-500 bg-orange-50 shadow-sm' : 'border-slate-300 bg-white hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-500">Slide {idx + 1}</span>
                    {slides.length > 1 && (
                      <button
                        onClick={(e) => deleteSlide(idx, e)}
                        className="rounded p-0.5 text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-red-100 hover:text-red-600"
                        title="Delete Slide"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  {/* Mini Slide Preview */}
                  <div
                    className="relative w-full h-20 rounded border border-slate-200 overflow-hidden"
                    style={{ backgroundColor: s.background || '#ffffff' }}
                  >
                    <div className="origin-top-left scale-[0.18]" style={{ width: '800px', height: '450px' }}>
                      {s.elements.map((el) => (
                        <div
                          key={el.id}
                          style={{ position: 'absolute', left: el.x, top: el.y, width: el.width }}
                        >
                          {el.type === 'text' ? (
                            <div style={{ fontSize: el.fontSize, color: el.color, fontWeight: el.bold ? 'bold' : 'normal', textAlign: el.align }}>
                              {el.text}
                            </div>
                          ) : (
                            <div dangerouslySetInnerHTML={{ __html: el.svg }} />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Main 16:9 Slide Stage */}
            <div
              className="flex-1 overflow-auto bg-slate-200 p-8 flex items-center justify-center"
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onClick={() => setSelectedElementId(null)}
            >
              <div
                ref={slideCanvasRef}
                className="relative shrink-0 shadow-2xl border border-slate-300 select-none"
                style={{
                  width: '800px',
                  height: '450px',
                  backgroundColor: currentSlide?.background || '#ffffff'
                }}
              >
                {currentSlide?.elements.map((el) => {
                  const isSelected = el.id === selectedElementId;
                  return (
                    <div
                      key={el.id}
                      onClick={(e) => { e.stopPropagation(); setSelectedElementId(el.id); }}
                      style={{
                        position: 'absolute',
                        left: `${el.x}px`,
                        top: `${el.y}px`,
                        width: `${el.width}px`
                      }}
                      className={`group rounded transition-shadow ${
                        isSelected ? 'ring-2 ring-blue-500 shadow-sm' : 'hover:ring-1 hover:ring-slate-300'
                      }`}
                    >
                      {/* Drag Handle Header on Hover/Select */}
                      <div
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          setSelectedElementId(el.id);
                          const rect = slideCanvasRef.current.getBoundingClientRect();
                          setDraggingElement({
                            id: el.id,
                            offsetX: e.clientX - rect.left - el.x,
                            offsetY: e.clientY - rect.top - el.y
                          });
                        }}
                        className={`absolute -top-5 left-0 flex items-center gap-1 rounded-t bg-blue-500 px-1.5 py-0.5 text-[10px] font-semibold text-white cursor-move ${
                          isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <Move className="h-2.5 w-2.5" /> Move
                      </div>

                      {el.type === 'text' ? (
                        <textarea
                          value={el.text}
                          onChange={(e) => updateSlideElement(el.id, { text: e.target.value })}
                          rows={Math.max(1, el.text.split('\n').length)}
                          style={{
                            fontSize: `${el.fontSize}px`,
                            color: el.color,
                            fontWeight: el.bold ? 'bold' : 'normal',
                            textAlign: el.align || 'left'
                          }}
                          className="w-full bg-transparent p-1.5 outline-none resize-none leading-snug"
                        />
                      ) : (
                        <div
                          dangerouslySetInnerHTML={{ __html: el.svg }}
                          className="w-full h-auto pointer-events-none p-1"
                        />
                      )}

                      {/* Right-edge Resize Handle */}
                      {isSelected && (
                        <div
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            setResizingElement({
                              id: el.id,
                              startX: e.clientX,
                              startWidth: el.width
                            });
                          }}
                          className="absolute -right-1.5 top-1/2 -translate-y-1/2 h-4 w-3 rounded-sm bg-blue-600 border border-white cursor-ew-resize shadow"
                          title="Drag to resize width"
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
            <div className="flex items-center gap-2">
              <span>Slideshow Presentation Studio</span>
              {activeReferenceDoc && (
                <span className="flex items-center gap-1 text-purple-600 font-bold">
                  • Split-Screen Active ({activeReferenceDoc.title})
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span>Slide {activeSlideIndex + 1} of {slides.length}</span>
              <span>{currentSlide?.elements?.length || 0} Objects on Slide</span>
            </div>
          </div>
        </div>
      ) : (
        /* ====================================================================
           WORD PROCESSOR EDITOR
           ==================================================================== */
        <>
          {/* Formatting Toolbar */}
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

            <div className="h-5 w-[1px] bg-slate-200 mx-1" />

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

            <span className="text-xs font-medium text-slate-400 pl-1">Spacing:</span>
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

            {/* Header / Footer Toggles */}
            <button 
              onClick={toggleHeader} 
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold border ${showHeader ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
              title="Toggle Header"
            >
              <PanelTop className="h-3.5 w-3.5" /> Header {showHeader ? 'On' : 'Off'}
            </button>

            <button 
              onClick={toggleFooter} 
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold border ${showFooter ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
              title="Toggle Footer"
            >
              <PanelBottom className="h-3.5 w-3.5" /> Footer {showFooter ? 'On' : 'Off'}
            </button>
          </div>

          {/* Paper Workspace Outer Scroll Wrapper */}
          <div className="scroll-wrapper flex-1 overflow-y-auto bg-slate-200 py-8">
            <div className="mx-auto bg-white rounded shadow-xl border border-slate-300 p-16 w-[816px] min-h-[1056px] h-auto flex flex-col justify-between">
              
              {/* Screen Header Control Section */}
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
                    <button onClick={toggleHeader} className="text-xs text-slate-400 hover:text-red-500 font-bold" title="Remove Header">✕</button>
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

              {/* Core Text Editor Container (with Native Spellcheck Enabled) */}
              <div
                ref={editorRef}
                contentEditable
                spellCheck={true}
                lang="en"
                autoCorrect="on"
                autoCapitalize="sentences"
                suppressContentEditableWarning
                onInput={handleEditorInput}
                onKeyDown={handleKeyDown}
                onKeyUp={checkActiveFormats}
                onMouseUp={checkActiveFormats}
                className="outline-none text-slate-900 leading-relaxed font-sans min-h-[864px] h-auto flex-1"
              />

              {/* Screen Footer Control Section */}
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
                      <button onClick={toggleFooter} className="text-xs text-slate-400 hover:text-red-500 font-bold" title="Remove Footer">✕</button>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Bottom Status Bar */}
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

  {/* --- CARTOON CLIPART SEARCH MODAL --- */}
  {isClipartModalOpen && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
      <div className="flex h-[75vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-800">Cartoon Clipart Library</h3>
          </div>
          <button onClick={() => setIsClipartModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={clipartSearch}
              onChange={(e) => setClipartSearch(e.target.value)}
              placeholder="Search cartoons (e.g., rocket, cat, science, book, sun, star, castle)..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filteredClipart.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center text-slate-400 text-xs">
              No cartoon images found matching "{clipartSearch}".
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {filteredClipart.map((clip) => (
                <button
                  key={clip.id}
                  onClick={() => addClipartToSlide(clip)}
                  className="flex flex-col items-center rounded-xl border border-slate-200 p-3 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all group"
                >
                  <div
                    dangerouslySetInnerHTML={{ __html: clip.svg }}
                    className="h-20 w-20 mb-2 group-hover:scale-105 transition-transform"
                  />
                  <span className="text-xs font-semibold text-slate-700">{clip.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )}

  {/* --- FULLSCREEN PRESENTATION PLAYER OVERLAY --- */}
  {isPresenting && (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-6 select-none">
      <div
        className="relative shadow-2xl overflow-hidden"
        style={{
          width: '960px',
          height: '540px',
          backgroundColor: currentSlide?.background || '#ffffff'
        }}
      >
        <div className="origin-top-left scale-[1.2]" style={{ width: '800px', height: '450px' }}>
          {currentSlide?.elements.map((el) => (
            <div
              key={el.id}
              style={{ position: 'absolute', left: `${el.x}px`, top: `${el.y}px`, width: `${el.width}px` }}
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
                >
                  {el.text}
                </div>
              ) : (
                <div dangerouslySetInnerHTML={{ __html: el.svg }} className="w-full h-auto" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4 rounded-full bg-slate-800/90 px-5 py-2 text-white shadow-lg">
        <button
          onClick={() => setActiveSlideIndex((prev) => Math.max(0, prev - 1))}
          disabled={activeSlideIndex === 0}
          className="rounded-full p-1.5 hover:bg-slate-700 disabled:opacity-40"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-xs font-semibold">
          Slide {activeSlideIndex + 1} of {slides.length}
        </span>
        <button
          onClick={() => setActiveSlideIndex((prev) => Math.min(slides.length - 1, prev + 1))}
          disabled={activeSlideIndex === slides.length - 1}
          className="rounded-full p-1.5 hover:bg-slate-700 disabled:opacity-40"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className="h-4 w-[1px] bg-slate-600" />
        <button
          onClick={() => setIsPresenting(false)}
          className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold hover:bg-red-700"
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
              {isTeacher && <p className="text-xs text-slate-500 mt-1">Click "Upload Reference PDF" in the header to add one.</p>}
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
                      title="Print Document"
                    >
                      <Printer className="h-3.5 w-3.5" /> Print
                    </button>

                    {isTeacher && (
                      <button
                        onClick={(e) => deleteReferenceDoc(docItem, e)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Delete Reference Document"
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

        <div className="border-t border-slate-200 bg-slate-50 px-6 py-3 flex justify-between items-center text-xs text-slate-500">
          <span>{referenceDocs.length} Reference Material{referenceDocs.length === 1 ? '' : 's'} Available</span>
          <button onClick={() => setIsRefModalOpen(false)} className="font-semibold text-slate-700 hover:underline">
            Close
          </button>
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
              placeholder="e.g. Chapter 4 Reading Passage, Primary Source"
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
              placeholder="e.g. History Essay #2, Weekly Science Analysis"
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
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Clock className="h-3.5 w-3.5 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" /> Upload to Classroom
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )}

  {/* --- TEACHER MODE PASSWORD VERIFICATION MODAL --- */}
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

        <p className="text-xs text-slate-500 mb-4">
          Please enter the teacher security passcode to access upload and deletion controls.
        </p>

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
              className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-amber-700 transition-colors"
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
