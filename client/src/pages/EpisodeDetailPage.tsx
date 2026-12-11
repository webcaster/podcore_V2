import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowUp, ArrowDown, Save, Plus, Trash2, GripVertical, Mic2, Music, Megaphone,
  FileText, ChevronDown, ChevronUp, Calendar, Clock, Tag, Users, Loader2,
  Download, Settings, Wrench, Bold, Italic, Underline, List, ListOrdered,
  AlignLeft, AlignCenter, AlignRight, Heading1, Heading2, Quote, Code,
  AlertTriangle, Lightbulb, BarChart3, Cpu, Mic, Volume2, Film, Info, CheckCircle, Circle,
  Search, Star, CheckSquare, Square, BookOpen, UserCheck, Layers, ExternalLink, X,
  MessageSquare, HelpCircle, FileEdit, StickyNote, Target, Timer, Timer as TimerIcon,
  RotateCcw, FolderOpen, RefreshCw, Eye, MessageCircle, History, Lock, Wifi, WifiOff, ClipboardCheck
} from 'lucide-react';
import { episodesApi, adminApi, editorialApi, editorialHubApi, sponsorsApi, mediaApi, episodeWorkflowApi, type EditorialTextBlock, type TopicWorkshopDraft } from '../lib/api';
import { sponsorsV2Api, episodeTemplatesApi } from '../lib/api-v2';
import Modal from '../components/ui/Modal';
import IdeaImportModal from '../components/ui/IdeaImportModal';
import PdfLayoutPicker from '../components/ui/PdfLayoutPicker';
import { useApp } from '../contexts/AppContext';
import { useEpisodeCollaboration } from '../hooks/useEpisodeCollaboration';
import EditableField from '../components/episodes/EditableField';
import PreviewPane from '../components/episodes/PreviewPane';
import SponsoringQuickBook from '../components/episodes/SponsoringQuickBook';
import EpisodeMediaManager from '../components/episodes/EpisodeMediaManager';
import CommentThread from '../components/episodes/CommentThread';
import ChangeHistory from '../components/episodes/ChangeHistory';
import ProductionWorkflowGate from '../components/episodes/ProductionWorkflowGate';

const BLOCK_TYPES = [
  { value: 'intro', label: 'Intro', color: 'text-accent-cyan', bg: 'bg-accent-cyan/20' },
  { value: 'segment', label: 'Segment', color: 'text-accent-blue', bg: 'bg-accent-blue/20' },
  // Bestehende Freitext-Blöcke bleiben lesbar; für neue Blöcke steht bewusst nur der strukturierte Interviewweg bereit.
  { value: 'interview', label: 'Interview (klassisch)', color: 'text-accent-purple', bg: 'bg-accent-purple/20', legacy: true },
  // Strukturierter Interviewblock: Partner, Fragen, Reihenfolge und Freigabe gehören zusammen.
  { value: 'interview_questions', label: 'Interview', color: 'text-accent-purple', bg: 'bg-accent-purple/10' },
  { value: 'highlights', label: 'Highlights', color: 'text-accent-yellow', bg: 'bg-accent-yellow/20' },
  { value: 'ad', label: 'Werbung', color: 'text-accent-orange', bg: 'bg-accent-orange/20' },
  { value: 'jingle', label: 'Jingle', color: 'text-accent-green', bg: 'bg-accent-green/20' },
  { value: 'outro', label: 'Outro', color: 'text-accent-red', bg: 'bg-accent-red/20' },
  { value: 'custom', label: 'Benutzerdefiniert', color: 'text-text-secondary', bg: 'bg-surface-overlay' },
];

const STATUS_OPTIONS = [
  { value: 'idee', label: 'Idee', color: 'bg-surface-overlay text-text-muted' },
  { value: 'entwurf', label: 'Entwurf', color: 'bg-surface-overlay text-text-muted' },
  { value: 'aufnahme', label: 'Aufnahme', color: 'bg-accent-orange/20 text-accent-orange' },
  { value: 'produktion', label: 'Produktion', color: 'bg-accent-blue/20 text-accent-blue' },
  { value: 'geplant', label: 'Geplant', color: 'bg-accent-purple/20 text-accent-purple' },
  { value: 'veroeffentlicht', label: 'Veröffentlicht', color: 'bg-accent-green/20 text-accent-green' },
  { value: 'archiviert', label: 'Archiviert', color: 'bg-surface-overlay text-text-muted' },
];

const TEXT_BLOCK_TYPE_OPTIONS: Array<{ value: EditorialTextBlock['type'] | 'all'; label: string }> = [
  { value: 'all', label: 'Alle Typen' },
  { value: 'intro', label: 'Intro' },
  { value: 'outro', label: 'Outro' },
  { value: 'teaser', label: 'Teaser' },
  { value: 'description', label: 'Beschreibung' },
  { value: 'show-notes', label: 'Show Notes' },
  { value: 'cta', label: 'Call-to-Action' },
  { value: 'sponsor', label: 'Sponsoring' },
  { value: 'transition', label: 'Übergang' },
  { value: 'question', label: 'Frage' },
  { value: 'custom', label: 'Freier Baustein' },
];

const EDITOR_TABS = [
  { key: 'meta', label: 'Grunddaten', hint: 'Titel, Termine und Beteiligte', icon: <Tag size={16} /> },
  { key: 'hub', label: 'Recherche & Ideen', hint: 'Ideen und Interviewfragen übernehmen', icon: <BookOpen size={16} /> },
  { key: 'script', label: 'Skript', hint: 'Ablauf und Sprechertext bearbeiten', icon: <FileText size={16} /> },
  { key: 'production', label: 'Produktion', hint: 'Notizen für Aufnahme und Schnitt', icon: <Wrench size={16} /> },
  { key: 'technical', label: 'Technik', hint: 'Wiederkehrendes Aufnahme-Setup', icon: <Settings size={16} /> },
  { key: 'ads', label: 'Werbung', hint: 'Werbeplätze und Buchungen', icon: <Megaphone size={16} /> },
  { key: 'shownotes', label: 'Show-Notes', hint: 'Öffentliche Links und Beschreibung', icon: <StickyNote size={16} /> },
  { key: 'workflow', label: 'Abnahme & Check', hint: 'Aufnahme, Audio und Veröffentlichung prüfen', icon: <ClipboardCheck size={16} /> },
] as const;
type EditorTab = typeof EDITOR_TABS[number]['key'];

const EDITOR_STAGES = [
  { key: 'prepare', label: 'Vorbereiten', hint: 'Grunddaten und Recherche', tabs: ['meta', 'hub'] as EditorTab[] },
  { key: 'write', label: 'Skript', hint: 'Ablauf und Sprechertext', tabs: ['script'] as EditorTab[] },
  { key: 'produce', label: 'Produktion', hint: 'Aufnahme, Technik und Werbung', tabs: ['production', 'technical', 'ads'] as EditorTab[] },
  { key: 'publish', label: 'Veröffentlichen', hint: 'Show-Notes, Abnahme und Freigabe', tabs: ['shownotes', 'workflow'] as EditorTab[] },
] as const;

// ── Rich Text Toolbar ──────────────────────────────────────────────────────
function RichTextToolbar({ targetRef }: { targetRef: React.RefObject<HTMLDivElement | null> }) {
  const exec = (cmd: string, value?: string) => {
    targetRef.current?.focus();
    document.execCommand(cmd, false, value);
  };

  const buttons = [
    { icon: <Bold size={13} />, cmd: 'bold', title: 'Fett (Strg+B)' },
    { icon: <Italic size={13} />, cmd: 'italic', title: 'Kursiv (Strg+I)' },
    { icon: <Underline size={13} />, cmd: 'underline', title: 'Unterstrichen (Strg+U)' },
    null,
    { icon: <Heading1 size={13} />, cmd: 'formatBlock', value: 'h2', title: 'Überschrift 1' },
    { icon: <Heading2 size={13} />, cmd: 'formatBlock', value: 'h3', title: 'Überschrift 2' },
    { icon: <Quote size={13} />, cmd: 'formatBlock', value: 'blockquote', title: 'Zitat' },
    { icon: <Code size={13} />, cmd: 'formatBlock', value: 'pre', title: 'Code-Block' },
    null,
    { icon: <List size={13} />, cmd: 'insertUnorderedList', title: 'Aufzählung' },
    { icon: <ListOrdered size={13} />, cmd: 'insertOrderedList', title: 'Nummerierte Liste' },
    null,
    { icon: <AlignLeft size={13} />, cmd: 'justifyLeft', title: 'Linksbündig' },
    { icon: <AlignCenter size={13} />, cmd: 'justifyCenter', title: 'Zentriert' },
    { icon: <AlignRight size={13} />, cmd: 'justifyRight', title: 'Rechtsbündig' },
  ];

  return (
    <div className="flex items-center gap-0.5 flex-wrap px-3 py-2 bg-obsidian-800 border-b border-surface-border rounded-t-lg">
      {buttons.map((btn, i) =>
        btn === null ? (
          <div key={i} className="w-px h-4 bg-surface-border mx-1" />
        ) : (
          <button
            key={i}
            type="button"
            title={btn.title}
            aria-label={btn.title}
            onClick={event => { if (event.detail === 0) exec(btn.cmd, (btn as any).value); }}
            onMouseDown={e => { e.preventDefault(); exec(btn.cmd, (btn as any).value); }}
            className="p-1.5 rounded text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors"
          >
            {btn.icon}
          </button>
        )
      )}
    </div>
  );
}

// ── Rich Text Editor ───────────────────────────────────────────────────────
function RichTextEditor({
  value, onChange, placeholder, disabled, minHeight = 120
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minHeight?: number;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isComposing = useRef(false);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const handleInput = () => {
    if (!isComposing.current && editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="border border-surface-border rounded-lg overflow-hidden">
      {!disabled && <RichTextToolbar targetRef={editorRef} />}
      <div
        ref={editorRef}
        contentEditable={!disabled}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={placeholder || 'Text bearbeiten'}
        onInput={handleInput}
        onCompositionStart={() => { isComposing.current = true; }}
        onCompositionEnd={() => { isComposing.current = false; handleInput(); }}
        data-placeholder={placeholder}
        style={{ minHeight }}
        className={`w-full bg-obsidian-900 text-text-primary text-sm p-4 focus:outline-none prose-editor ${disabled ? 'opacity-60 cursor-default' : ''}`}
      />
    </div>
  );
}

export default function EpisodeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { can, showSuccess, showError, user, features } = useApp();
  const visibleEditorTabs = EDITOR_TABS.filter(tab =>
    (tab.key !== 'ads' || (can('canViewSponsors') && features.sponsoring)) &&
    (tab.key !== 'hub' || (can('canViewIdeas') && features.editorial))
  );
  const { otherUsers, locks, connectionStatus, lockMessage, beginEditing, isLockedByOther, getBlockCollaborators, clearLockMessage } = useEpisodeCollaboration(id, user?.id);
  const [episode, setEpisode] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [showPdfOptions, setShowPdfOptions] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [changeTick, setChangeTick] = useState(0);
  const changeRevision = useRef(0);
  const savingRef = useRef(false);
  const saveHandlerRef = useRef<() => Promise<boolean>>(async () => false);
  const [workflowUpdatedAt, setWorkflowUpdatedAt] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState<EditorTab | 'preview'>('script');
  const [expandedSideMenus, setExpandedSideMenus] = useState<{ [key: string]: boolean }>({ feedback: false, history: false });
  const [expandedMediaSections, setExpandedMediaSections] = useState<{ [key: string]: boolean }>({ media: false, audio: false });

  const selectTab = (tab: EditorTab) => {
    if (!visibleEditorTabs.some(item => item.key === tab)) return;
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };
  const requestedTab = searchParams.get('tab');
  useEffect(() => {
    if (visibleEditorTabs.some(tab => tab.key === requestedTab)) setActiveTab(requestedTab as EditorTab);
    else setActiveTab('script');
  }, [id, requestedTab, features.sponsoring, features.editorial, can]);

  useEffect(() => {
    const saveShortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return;
      event.preventDefault();
      if (can('canEditEpisodes') && isDirty) void saveHandlerRef.current();
    };
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty) return;
      event.preventDefault();
      event.returnValue = '';
    };
    const guardLinkNavigation = (event: MouseEvent) => {
      if (!isDirty || event.defaultPrevented || event.button !== 0) return;
      const link = (event.target as Element)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || link.download || link.target === '_blank') return;
      const destination = new URL(link.href, window.location.href);
      if (destination.pathname === window.location.pathname) return;
      if (!window.confirm('Es gibt ungespeicherte Episodenänderungen. Trotzdem verlassen?')) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener('keydown', saveShortcut);
    document.addEventListener('click', guardLinkNavigation, true);
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => {
      document.removeEventListener('keydown', saveShortcut);
      document.removeEventListener('click', guardLinkNavigation, true);
      window.removeEventListener('beforeunload', warnBeforeUnload);
    };
  }, [isDirty, can]);

  // Redaktionshub-Tab States
  const [hubIdeas, setHubIdeas] = useState<any[]>([]);
  const [hubInterviews, setHubInterviews] = useState<any[]>([]);
  const [hubSearch, setHubSearch] = useState('');
  const [hubStatusFilter, setHubStatusFilter] = useState('');
  const [hubTopicDraft, setHubTopicDraft] = useState<TopicWorkshopDraft | null>(null);
  const [hubTextBlocks, setHubTextBlocks] = useState<EditorialTextBlock[]>([]);
  const [hubTextBlockSearch, setHubTextBlockSearch] = useState('');
  const [hubTextBlockType, setHubTextBlockType] = useState<EditorialTextBlock['type'] | 'all'>('all');
  const [isLoadingHub, setIsLoadingHub] = useState(false);
  const [selectedHubIdea, setSelectedHubIdea] = useState<any>(null);
  const [showIdeaImportModal, setShowIdeaImportModal] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState<any>(null);
  
  // Toggle Media/Audio Sections
  const toggleMediaSection = (section: string) => {
    setExpandedMediaSections(prev => ({ ...prev, [section]: !prev[section] }));
  };
  
  // Toggle Side Menu Sections
  const toggleSideMenu = (section: string) => {
    setExpandedSideMenus(prev => ({ ...prev, [section]: !prev[section] }));
  };
  const [showNewInterviewModal, setShowNewInterviewModal] = useState(false);
  const [newInterviewForm, setNewInterviewForm] = useState({ name: '', company: '', role: '', email: '', bio: '', guestIntro: '' });
  const [adBookings, setAdBookings] = useState<any[]>([]);
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [showAdBookingModal, setShowAdBookingModal] = useState(false);
  const [adBookingForm, setAdBookingForm] = useState<any>({ adSlotId: '', sponsorId: '', position: 'mid-roll', scriptText: '', presentationText: '', duration: '', confirmed: false, timePosition: '' });
  const [isLoadingAds, setIsLoadingAds] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState<'request' | 'approve' | 'reject' | null>(null);
  const [isApproving, setIsApproving] = useState(false);
  const [workflowEnabled, setWorkflowEnabled] = useState(false);
  const [interviewApprovalRequired, setInterviewApprovalRequired] = useState(false);
  const [isImportingHub, setIsImportingHub] = useState(false);
  const [linkedIdeaId, setLinkedIdeaId] = useState<string | null>(null);
  const [linkedPlanItemId, setLinkedPlanItemId] = useState<string | null>(null);
  const [hubSyncState, setHubSyncState] = useState<{ at: string; scope: string; changedBy?: string } | null>(null);

  // PDF Layout & Dateiname
  const [pdfLayoutId, setPdfLayoutId] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [pdfDocTitle, setPdfDocTitle] = useState('');
  const [addNotesPage, setAddNotesPage] = useState(false);
  const [useClassicLayout, setUseClassicLayout] = useState(false);

  // Script-fertig Status
  const [scriptReady, setScriptReady] = useState(false);
  const [isTogglingScriptReady, setIsTogglingScriptReady] = useState(false);

  // Episoden-Vorlagen
  const [templates, setTemplates] = useState<any[]>([]);
  const [showTemplateSaveModal, setShowTemplateSaveModal] = useState(false);
  const [showTemplateLoadModal, setShowTemplateLoadModal] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);

  // Block collapse state
  const [collapsedBlocks, setCollapsedBlocks] = useState<Record<string, boolean>>({});
  const toggleBlockCollapse = (blockId: string) =>
    setCollapsedBlocks(prev => ({ ...prev, [blockId]: !prev[blockId] }));
  const collapseAll = () => setCollapsedBlocks(Object.fromEntries(blocks.map(b => [b.id, true])));
  const expandAll = () => setCollapsedBlocks({});

  // Media Library Modal
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [mediaTargetBlock, setMediaTargetBlock] = useState<string | null>(null);
  const [mediaList, setMediaList] = useState<any[]>([]);
  const [mediaSearch, setMediaSearch] = useState('');

  // Form state
  const [form, setForm] = useState<any>({});
  const [blocks, setBlocks] = useState<any[]>([]);
  const [tagInput, setTagInput] = useState('');

  // Production info
  const [productionInfo, setProductionInfo] = useState('');

  // Show-Notes
  const [showNotes, setShowNotes] = useState('');

  // Technical data fields
  const [technicalData, setTechnicalData] = useState<Record<string, any>>({
    sampleRate: '',
    bitrate: '',
    format: '',
    channels: '',
    microphone: '',
    interface: '',
    daw: '',
    recordingLocation: '',
    mixedBy: '',
    masteredBy: '',
    musicLicense: '',
    introOutroMusic: '',
    additionalNotes: '',
  });
  const [technicalDefaultsForEpisode, setTechnicalDefaultsForEpisode] = useState<Record<string, string>>({});
  const [technicalProfiles, setTechnicalProfiles] = useState<Array<{ id: string; name: string; values: Record<string, string> }>>([]);
  const [selectedTechnicalProfileId, setSelectedTechnicalProfileId] = useState('global-standard');
  const [altDuration, setAltDuration] = useState<string>('');

  const [allSponsors, setAllSponsors] = useState<any[]>([]);
  const [adCategories, setAdCategories] = useState<any[]>([]);
  const [adBookingMode, setAdBookingMode] = useState<'slot' | 'special'>('special');
  const [specialBookingForm, setSpecialBookingForm] = useState<any>({ sponsorId: '', adCategoryId: '', position: 'mid-roll', scriptText: '', note: '', timePosition: '' });
  // v2.12.0: Neue Buchungen aus ad_bookings
  const [v2Bookings, setV2Bookings] = useState<any[]>([]);
  const [isLoadingV2Bookings, setIsLoadingV2Bookings] = useState(false);
  const [showV2BookingModal, setShowV2BookingModal] = useState(false);
  const [v2BookingForm, setV2BookingForm] = useState<any>({ slotId: '', startDate: '', endDate: '', price: '', notes: '' });
  const [v2SponsorSlots, setV2SponsorSlots] = useState<any[]>([]);

  const visibleHubTextBlocks = useMemo(() => {
    const query = hubTextBlockSearch.trim().toLocaleLowerCase('de-DE');
    return hubTextBlocks.filter((block) => {
      if (hubTextBlockType !== 'all' && block.type !== hubTextBlockType) return false;
      if (!query) return true;
      return [block.title, block.content, ...(block.tags || [])]
        .some((value) => String(value || '').toLocaleLowerCase('de-DE').includes(query));
    });
  }, [hubTextBlocks, hubTextBlockSearch, hubTextBlockType]);

  useEffect(() => {
    // Partner und Fragen werden auch im Script-Tab benötigt, damit manuelle
    // Interview-Blöcke ohne vorherigen Wechsel in den Redaktionshub funktionieren.
    void loadHubData();
  }, [linkedIdeaId]);

  const loadHubData = async () => {
    setIsLoadingHub(true);
    try {
      const [ideas, interviews, topicDraft, textBlocks] = await Promise.all([
        editorialHubApi.getIdeasForEpisode({ search: hubSearch || undefined, status: hubStatusFilter || undefined }),
        editorialHubApi.getInterviewsForEpisode({ ideaId: linkedIdeaId || undefined }),
        linkedIdeaId ? editorialHubApi.getTopicWorkshop(linkedIdeaId) : Promise.resolve(null),
        editorialHubApi.listTextBlocks({
          ideaId: linkedIdeaId || undefined,
          scope: linkedIdeaId ? 'all' : 'global',
        }),
      ]);
      setHubIdeas(ideas);
      setHubInterviews(interviews);
      setHubTopicDraft(topicDraft);
      setHubTextBlocks(textBlocks);
    } catch (err: any) { showError(err.message); }
    finally { setIsLoadingHub(false); }
  };

  const handleImportIdeaFull = async (idea: any) => {
    // Vollständige Idee laden
    let fullIdea = idea;
    try {
      fullIdea = await editorialHubApi.getIdeaFull(idea.id);
    } catch (_) {}
    setSelectedHubIdea(fullIdea);
    setShowIdeaImportModal(true);
  };

  const toInterviewBlockQuestion = (question: any) => {
    const approved = question?.approved === true || question?.approved === 1 || question?.approvalStatus === 'freigegeben';
    return {
      id: question?.sourceQuestionId || question?.id || `question_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      sourceQuestionId: question?.sourceQuestionId || question?.id || null,
      question: String(question?.question || question?.text || ''),
      category: question?.category || '',
      answerDuration: typeof question?.answerDuration === 'number' ? question.answerDuration : 90,
      notes: question?.notes || '',
      approved,
      approvalStatus: question?.approvalStatus || (approved ? 'freigegeben' : 'offen'),
      approvalRequestedAt: question?.approvalRequestedAt || null,
    };
  };

  const handleApplyIdeaToEpisode = (idea: any, options: { title: boolean; description: boolean; tags: boolean; notes: boolean; guests: boolean; blocks: boolean }) => {
    setLinkedIdeaId(idea.id);
    setEpisode((previous: any) => ({ ...previous, ideaId: idea.id }));
    updateForm('ideaId', idea.id);
    if (options.title && idea.title) updateForm('title', idea.title);
    if (options.description && idea.description) updateForm('description', idea.description);
    if (options.tags && idea.tags?.length) updateForm('tags', [...(form.tags || []), ...idea.tags.filter((t: string) => !(form.tags || []).includes(t))]);
    if (options.guests && idea.interviewPartners?.length) {
      const guestNames = idea.interviewPartners.map((p: any) => p.name).join(', ');
      updateForm('guests', form.guests ? `${form.guests}, ${guestNames}` : guestNames);
    }
    if (options.notes) {
      let hubNotes = '';
      if (idea.notes?.length) hubNotes += '## Notizen\n' + idea.notes.map((n: any) => `- ${n.content}`).join('\n') + '\n\n';
      if (idea.checklists?.length) hubNotes += '## Checkliste\n' + idea.checklists.map((c: any) => `${c.isDone ? '[x]' : '[ ]'} ${c.title}`).join('\n') + '\n\n';
      if (idea.interviewQuestions?.length) hubNotes += '## Interview-Fragen\n' + idea.interviewQuestions.map((q: any) => `- ${q.question}${q.partnerName ? ` (${q.partnerName})` : ''}`).join('\n');
      if (hubNotes) {
        const sep = form.notes?.trim() ? '\n\n---\n\n' : '';
        updateForm('notes', (form.notes || '') + sep + hubNotes);
      }
    }
    if (options.blocks && idea.interviewPartners?.length) {
      const newBlocks = idea.interviewPartners.map((p: any, pIdx: number) => {
        const partnerQuestions = (idea.interviewQuestions || []).filter((q: any) => q.partnerId === p.id);
        const structuredQuestions = partnerQuestions.map((q: any) => toInterviewBlockQuestion(q));
        return {
          id: Math.random().toString(36).slice(2),
          type: 'interview_questions',
          title: `Interview-Fragen: ${p.name}`,
          partnerId: p.id || null,
          partnerName: p.name,
          partnerCompany: p.company || '',
          partnerRole: p.role || '',
          questions: structuredQuestions,
          content: '',
          duration: calculateDuration('', 'interview_questions', structuredQuestions),
          order: blocks.length + pIdx,
          assetId: null,
          assetName: null,
        };
      });
      setBlocks(prev => [...prev, ...newBlocks]);
    }
    showSuccess('Idee übernommen');
    setShowIdeaImportModal(false);
    markDirty();
  };

  const appendPlainText = (current: string, content: string) => {
    const cleanCurrent = String(current || '').trim();
    const cleanContent = String(content || '').trim();
    return `${cleanCurrent}${cleanCurrent && cleanContent ? '\n\n' : ''}${cleanContent}`;
  };

  const plainTextToHtml = (content: string) => {
    const escapeHtml = (value: string) => value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
    return String(content || '').trim().split(/\n{2,}/)
      .filter(Boolean)
      .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
      .join('');
  };

  const appendRichText = (current: string, content: string) => {
    const richContent = plainTextToHtml(content);
    const cleanCurrent = String(current || '').trim();
    return `${cleanCurrent}${cleanCurrent && richContent ? '<p><br></p>' : ''}${richContent}`;
  };

  const addScriptTextBlock = (title: string, content: string, type: string = 'custom') => {
    const blockType = ['intro', 'outro', 'transition', 'sponsor'].includes(type)
      ? (type === 'transition' ? 'segment' : type === 'sponsor' ? 'ad' : type)
      : 'custom';
    const richContent = plainTextToHtml(content);
    const newBlock = {
      id: Math.random().toString(36).slice(2),
      type: blockType,
      title,
      content: richContent,
      duration: calculateDuration(richContent),
      order: blocks.length,
      assetId: null,
      assetName: null,
    };
    setBlocks((previous) => [...previous, newBlock]);
    setActiveTab('script');
    markDirty();
  };

  const getTextBlockTarget = (block: EditorialTextBlock): 'description' | 'showNotes' | 'notes' | 'script' => {
    if (block.type === 'description' || block.type === 'teaser') return 'description';
    if (block.type === 'show-notes') return 'showNotes';
    if (block.type === 'question' || block.type === 'custom') return 'notes';
    return 'script';
  };

  const handleUseTextBlock = (block: EditorialTextBlock) => {
    const target = getTextBlockTarget(block);
    if (target === 'description') updateForm('description', appendPlainText(form.description, block.content));
    else if (target === 'showNotes') {
      setShowNotes((current) => appendRichText(current, block.content));
      markDirty();
    } else if (target === 'notes') updateForm('notes', appendPlainText(form.notes, block.content));
    else addScriptTextBlock(block.title, block.content, block.type);
    showSuccess(`„${block.title}“ wurde ${target === 'script' ? 'als Script-Block' : target === 'showNotes' ? 'in die Show Notes' : target === 'description' ? 'in die Beschreibung' : 'in die Notizen'} übernommen`);
  };

  const handleUseTopicDraftField = (field: keyof TopicWorkshopDraft) => {
    if (!hubTopicDraft) return;
    const value = hubTopicDraft[field];
    if (typeof value !== 'string' || !value.trim()) return;
    if (field === 'episodeDescription' || field === 'teaser') {
      updateForm('description', appendPlainText(form.description, value));
      showSuccess(field === 'teaser' ? 'Teaser in die Beschreibung übernommen' : 'Episodenbeschreibung übernommen');
      return;
    }
    if (field === 'showNotes') {
      setShowNotes((current) => appendRichText(current, value));
      markDirty();
      showSuccess('Show Notes übernommen');
      return;
    }
    if (field === 'body' || field === 'callToAction') {
      addScriptTextBlock(field === 'body' ? 'Konzeptentwurf' : 'Call-to-Action', value, field === 'callToAction' ? 'cta' : 'custom');
      showSuccess(field === 'body' ? 'Konzeptentwurf als Script-Block übernommen' : 'Call-to-Action als Script-Block übernommen');
      return;
    }
    updateForm('notes', appendPlainText(form.notes, `${field === 'angle' ? 'Perspektive' : field === 'guidingQuestion' ? 'Leitfrage' : field === 'coreThesis' ? 'Kernaussage' : 'Zielgruppennutzen'}:\n${value}`));
    showSuccess('Konzeptinhalt in die Notizen übernommen');
  };

  const handleUseTopicConcept = () => {
    if (!hubTopicDraft) return;
    const sections = [
      ['Perspektive', hubTopicDraft.angle],
      ['Leitfrage', hubTopicDraft.guidingQuestion],
      ['Kernaussage', hubTopicDraft.coreThesis],
      ['Nutzen für die Zielgruppe', hubTopicDraft.audienceValue],
    ].filter(([, value]) => String(value || '').trim());
    if (!sections.length) return;
    const content = `## Themenkonzept\n${sections.map(([label, value]) => `### ${label}\n${value}`).join('\n\n')}`;
    updateForm('notes', appendPlainText(form.notes, content));
    showSuccess('Themenkonzept in die Episoden-Notizen übernommen');
  };

  const handleAddInterviewBlock = (partner: any) => {
    // Immer alle Partnerfragen übernehmen. Bei aktiviertem Freigabeworkflow bleibt ihr
    // Status sichtbar und wird im Abschluss-Check berücksichtigt, statt Fragen zu verlieren.
    const rawQuestions = partner.allQuestions?.length ? partner.allQuestions : (partner.approvedQuestions || []);
    const structuredQuestions = rawQuestions.map((question: any) => toInterviewBlockQuestion(question));
    const existingBlock = blocks.find((block) => block.type === 'interview_questions' && block.partnerId === partner.id);

    if (existingBlock) {
      setBlocks((previous) => previous.map((block) => {
        if (block.id !== existingBlock.id) return block;
        const existingDurations = new Map((block.questions || [])
          .filter((question: any) => question.sourceQuestionId)
          .map((question: any) => [question.sourceQuestionId, question.answerDuration]));
        const localQuestions = (block.questions || []).filter((question: any) => !question.sourceQuestionId);
        const refreshedQuestions = structuredQuestions.map((question: any) => ({
          ...question,
          answerDuration: existingDurations.get(question.sourceQuestionId) ?? question.answerDuration,
        }));
        const questions = [...refreshedQuestions, ...localQuestions];
        return {
          ...block,
          title: `Interview-Fragen: ${partner.name}${partner.company ? ` (${partner.company})` : ''}`,
          partnerId: partner.id,
          partnerName: partner.name,
          partnerCompany: partner.company || '',
          partnerRole: partner.role || '',
          questions,
          duration: block.manualDuration ? block.duration : calculateDuration('', 'interview_questions', questions),
        };
      }));
      setActiveTab('script');
      showSuccess(`Interview-Block für ${partner.name} aktualisiert (${structuredQuestions.length} Partnerfragen übernommen)`);
      markDirty();
      return;
    }

    const newBlock = {
      id: Math.random().toString(36).slice(2),
      type: 'interview_questions',
      title: `Interview-Fragen: ${partner.name}${partner.company ? ` (${partner.company})` : ''}`,
      partnerId: partner.id || null,
      partnerName: partner.name,
      partnerCompany: partner.company || '',
      partnerRole: partner.role || '',
      questions: structuredQuestions,
      content: '',
      duration: calculateDuration('', 'interview_questions', structuredQuestions),
      order: blocks.length,
      assetId: null,
      assetName: null,
    };
    setBlocks(prev => [...prev, newBlock]);
    setActiveTab('script');
    showSuccess(`Interview-Block für ${partner.name} hinzugefügt (${structuredQuestions.length} Partnerfragen übernommen)`);
    markDirty();
  };

  const handleAssignInterviewPartnerToBlock = (blockId: string, partnerId: string) => {
    const partner = hubInterviews.find((item) => item.id === partnerId);
    if (!partner) return;
    const sourceQuestions = (partner.allQuestions?.length ? partner.allQuestions : (partner.approvedQuestions || []))
      .map((question: any) => toInterviewBlockQuestion(question));

    setBlocks((previous) => previous.map((block) => {
      if (block.id !== blockId) return block;
      const existingDurations = new Map((block.questions || [])
        .filter((question: any) => question.sourceQuestionId)
        .map((question: any) => [question.sourceQuestionId, question.answerDuration]));
      const localQuestions = (block.questions || []).filter((question: any) => !question.sourceQuestionId);
      const questions = [
        ...sourceQuestions.map((question: any) => ({
          ...question,
          answerDuration: existingDurations.get(question.sourceQuestionId) ?? question.answerDuration,
        })),
        ...localQuestions,
      ];
      return {
        ...block,
        title: `Interview-Fragen: ${partner.name}${partner.company ? ` (${partner.company})` : ''}`,
        partnerId: partner.id,
        partnerName: partner.name,
        partnerCompany: partner.company || '',
        partnerRole: partner.role || '',
        questions,
        duration: block.manualDuration ? block.duration : calculateDuration('', 'interview_questions', questions),
      };
    }));
    markDirty();
    showSuccess(`Partner ${partner.name} ausgewählt; ${sourceQuestions.length} Fragen wurden übernommen`);
  };

  const updateInterviewBlockQuestion = (block: any, questionIndex: number, changes: Record<string, any>) => {
    const questions = (block.questions || []).map((question: any, index: number) => {
      if (index !== questionIndex) return question;
      const sourceTextChanged = Boolean(question.sourceQuestionId) && changes.question !== undefined && changes.question !== question.question;
      return {
        ...question,
        ...changes,
        ...(sourceTextChanged ? { sourceQuestionId: null, approved: false, approvalStatus: 'lokal', sourceModified: true } : {}),
      };
    });
    updateBlock(block.id, 'questions', questions);
  };

  const moveInterviewBlockQuestion = (block: any, questionIndex: number, direction: -1 | 1) => {
    const targetIndex = questionIndex + direction;
    const questions = [...(block.questions || [])];
    if (targetIndex < 0 || targetIndex >= questions.length) return;
    [questions[questionIndex], questions[targetIndex]] = [questions[targetIndex], questions[questionIndex]];
    updateBlock(block.id, 'questions', questions);
  };

  const addManualInterviewQuestion = (block: any) => {
    const localQuestion = {
      id: `local_question_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      sourceQuestionId: null,
      question: '',
      category: '',
      answerDuration: 90,
      notes: '',
      approved: false,
      approvalStatus: 'lokal',
    };
    updateBlock(block.id, 'questions', [...(block.questions || []), localQuestion]);
  };

  const saveManualInterviewQuestionToHub = async (block: any, questionIndex: number) => {
    const question = (block.questions || [])[questionIndex];
    if (!block.partnerId) {
      showError('Bitte zuerst einen Interview-Partner auswählen');
      return;
    }
    if (!String(question?.question || '').trim()) {
      showError('Bitte zuerst eine Frage eingeben');
      return;
    }
    try {
      const savedQuestion = await editorialApi.createQuestion({
        partnerId: block.partnerId,
        ideaId: linkedIdeaId || undefined,
        question: String(question.question).trim(),
        category: question.category || undefined,
        notes: question.notes || undefined,
        order: (block.questions || []).filter((item: any) => item.sourceQuestionId).length,
      });
      const saved = toInterviewBlockQuestion({ ...savedQuestion, answerDuration: question.answerDuration ?? 90 });
      updateInterviewBlockQuestion(block, questionIndex, saved);
      await loadHubData();
      showSuccess('Manuelle Frage im Redaktionshub gespeichert');
    } catch (err: any) { showError(err.message); }
  };

  const requestInterviewBlockQuestionApproval = async (block: any, questionIndex: number) => {
    const question = (block.questions || [])[questionIndex];
    if (!question?.sourceQuestionId) {
      showError('Bitte die manuelle Frage zuerst im Redaktionshub speichern');
      return;
    }
    if (question.approved || question.approvalStatus === 'angefragt') return;
    try {
      const updated = await editorialApi.requestQuestionApproval(question.sourceQuestionId);
      updateInterviewBlockQuestion(block, questionIndex, {
        approved: updated?.approved === true,
        approvalStatus: updated?.approvalStatus || 'angefragt',
        approvalRequestedAt: updated?.approvalRequestedAt || new Date().toISOString(),
      });
      await loadHubData();
      showSuccess('Freigabe für die Interview-Frage angefordert');
    } catch (err: any) { showError(err.message); }
  };

  const handleCreateInterviewPartner = async () => {
    if (!newInterviewForm.name.trim()) return;
    try {
      await editorialApi.createPartner({ ...newInterviewForm, ideaId: linkedIdeaId || undefined });
      setShowNewInterviewModal(false);
      setNewInterviewForm({ name: '', company: '', role: '', email: '', bio: '', guestIntro: '' });
      loadHubData();
      showSuccess('Interview-Partner erstellt');
    } catch (err: any) { showError(err.message); }
  };

  const loadAdBookings = async () => {
    if (!id) return;
    setIsLoadingAds(true);
    try {
      const [bookings, slotsData] = await Promise.all([
        sponsorsApi.getEpisodeBookings(id),
        sponsorsApi.getAvailableSlotsForEpisode(id)
      ]);
      setAdBookings(Array.isArray(bookings) ? bookings : []);
      // slotsData ist jetzt direkt { data: slots[], allSponsors: [], categories: [] }
      setAvailableSlots((slotsData as any)?.data || []);
      setAllSponsors((slotsData as any)?.allSponsors || []);
      setAdCategories((slotsData as any)?.categories || []);
    } catch (err: any) { showError(err.message); }
    finally { setIsLoadingAds(false); }
  };

  // v2.12.0: Neue Buchungen laden
  const loadV2Bookings = async () => {
    if (!id) return;
    setIsLoadingV2Bookings(true);
    try {
      // Alle Slots über neuen /v2/slots Endpunkt laden (effizienter als pro-Sponsor)
      const [allSlotsRes, allSponsorsData] = await Promise.all([
        sponsorsV2Api.listAllSlots(),
        sponsorsApi.list(),
      ]);
      const allSlots = (Array.isArray(allSlotsRes) ? allSlotsRes : (allSlotsRes as any)?.data || []);
      const sponsorList = Array.isArray(allSponsorsData) ? allSponsorsData : (allSponsorsData as any)?.data || [];

      // v2-Buchungen für diese Episode laden
      const allV2Bookings: any[] = [];
      await Promise.all(sponsorList.map(async (sp: any) => {
        try {
          const bkgs = await sponsorsV2Api.listBookings(sp.id, {});
          const episodeBookings = (Array.isArray(bkgs) ? bkgs : (bkgs as any)?.data || [])
            .filter((b: any) => b.episodeId === id || b.episode_id === id);
          allV2Bookings.push(...episodeBookings);
        } catch (_) {}
      }));

      setV2Bookings(allV2Bookings);
      setV2SponsorSlots(allSlots);
    } catch (err: any) { /* Stille Fehler – v2 ist optional */ }
    finally { setIsLoadingV2Bookings(false); }
  };

  const handleApprovalAction = async () => {
    if (!id || !approvalAction) return;
    setIsApproving(true);
    try {
      let updated: any;
      if (approvalAction === 'request') updated = await episodesApi.requestApproval(id, approvalNotes);
      else if (approvalAction === 'approve') updated = await episodesApi.approve(id, approvalNotes);
      else if (approvalAction === 'reject') updated = await episodesApi.reject(id, approvalNotes);
      if (updated) setEpisode(updated);
      showSuccess(approvalAction === 'request' ? 'Freigabe angefordert' : approvalAction === 'approve' ? 'Episode freigegeben' : 'Episode abgelehnt');
      setShowApprovalModal(false);
      setApprovalNotes('');
      setApprovalAction(null);
    } catch (err: any) { showError(err.message); }
    finally { setIsApproving(false); }
  };

  const handleResetApproval = async () => {
    if (!id) return;
    try {
      const updated = await episodesApi.resetApproval(id);
      setEpisode(updated);
      showSuccess('Freigabe-Status zurückgesetzt');
    } catch (err: any) { showError(err.message); }
  };

  useEffect(() => {
    if (!id) return;
    const params = new URLSearchParams(window.location.search);
    const planItemId = params.get('planItemId');
    if (planItemId) setLinkedPlanItemId(planItemId);

    Promise.all([
      episodesApi.get(id),
      adminApi.getSettings().catch(() => null),
    ]).then(([ep, settings]) => {
        setEpisode(ep);
        setWorkflowUpdatedAt(ep.updatedAt);
        setWorkflowEnabled(settings?.workflow?.episodeApprovalRequired ?? false);
        setInterviewApprovalRequired(settings?.workflow?.interviewApprovalRequired ?? false);
        setForm({
          title: ep.title || '',
          subtitle: ep.subtitle || '',
          description: ep.description || '',
          status: ep.status || 'entwurf',
          number: ep.number || '',
          recordingDate: ep.recordingDate?.slice(0, 10) || '',
          publishDate: ep.publishDate?.slice(0, 10) || '',
          plannedDate: ep.plannedDate?.slice(0, 10) || '',
          hosts: ep.hosts?.join(', ') || '',
          guests: ep.guests?.join(', ') || '',
          tags: ep.tags || [],
          notes: ep.notes || '',
        });
        setBlocks(ep.blocks || []);
        setProductionInfo(ep.productionInfo || '');
        setShowNotes(ep.showNotes || '');
        setAltDuration(ep.altDuration ? String(ep.altDuration) : '');
        setScriptReady(ep.scriptReady || false);
        if (ep.ideaId) setLinkedIdeaId(ep.ideaId);
        loadAdBookings();
        loadV2Bookings();
        const sourceTech = settings?.technicalDefaults || {};
        const globalTech = {
          sampleRate: sourceTech.sampleRate || '', bitrate: sourceTech.bitrate || '', format: sourceTech.format || '', channels: sourceTech.channels || '',
          microphone: sourceTech.microphone || sourceTech.micModel || '', interface: sourceTech.interface || sourceTech.interfaceModel || '',
          daw: sourceTech.daw || sourceTech.recordingSoftware || '', additionalNotes: sourceTech.additionalNotes || sourceTech.notes || '',
        };
        const configuredProfiles = Array.isArray(settings?.technicalProfiles) ? settings.technicalProfiles : [];
        setTechnicalDefaultsForEpisode(globalTech);
        setTechnicalProfiles([
          { id: 'global-standard', name: 'Globale Technik-Standards', values: globalTech },
          ...configuredProfiles.filter((profile: any) => profile?.id && profile?.name && profile?.values),
        ]);
        const episodeTech = (ep.technicalData && typeof ep.technicalData === 'object') ? ep.technicalData : {};
        setTechnicalData(prev => ({ ...prev, ...globalTech, ...episodeTech }));
      })
      .catch(err => showError(err.message))
      .finally(() => setIsLoading(false));
  }, [id]);

  const markDirty = () => {
    changeRevision.current += 1;
    setIsDirty(true);
    setChangeTick(tick => tick + 1);
  };

  const handleImportFromHub = async (silent: boolean | unknown = false) => {
    const quiet = silent === true;
    if (!linkedIdeaId) {
      if (!quiet) showError('Diese Episode hat keine verknüpfte Ideenmappe.');
      return;
    }
    setIsImportingHub(true);
    try {
      const [idea, notes, research, questions, checklist] = await Promise.all([
        editorialApi.getIdea(linkedIdeaId),
        editorialApi.listIdeaNotes(linkedIdeaId),
        editorialApi.listResearch({ relatedIdeaId: linkedIdeaId }),
        editorialApi.listQuestions({ ideaId: linkedIdeaId }),
        editorialApi.listIdeaChecklist(linkedIdeaId),
      ]);

      let hubNotes = `## RedaktionsHub: ${idea.title || 'Ideenmappe'}\n`;
      if (idea.description) hubNotes += `${idea.description}\n\n`;
      if (notes.length > 0) hubNotes += '### Notizen\n' + notes.map((n: any) => `- ${n.content}`).join('\n') + '\n\n';
      if (research.length > 0) hubNotes += '### Recherche-Quellen\n' + research.map((s: any) => `- ${s.title}${s.url ? ` (${s.url})` : ''}`).join('\n') + '\n\n';
      if (questions.length > 0) hubNotes += '### Interview-Fragen\n' + questions.map((q: any) => `- ${q.timestampSeconds != null ? `[${Math.floor(q.timestampSeconds / 60)}:${String(q.timestampSeconds % 60).padStart(2, '0')}] ` : ''}${q.question}${q.category ? ` (${q.category})` : ''}`).join('\n') + '\n\n';
      if (checklist.length > 0) hubNotes += '### Checkliste\n' + checklist.map((c: any) => `${c.isDone ? '[x]' : '[ ]'} ${c.title}`).join('\n');

      const start = '<!-- PODCORE_HUB_SYNC_START -->';
      const end = '<!-- PODCORE_HUB_SYNC_END -->';
      const managedBlock = `${start}\n${hubNotes.trim()}\n${end}`;
      setForm((previous: any) => {
        const currentNotes = String(previous.notes || '');
        const pattern = /<!-- PODCORE_HUB_SYNC_START -->[\s\S]*?<!-- PODCORE_HUB_SYNC_END -->/;
        const nextNotes = pattern.test(currentNotes)
          ? currentNotes.replace(pattern, managedBlock)
          : `${currentNotes.trim()}${currentNotes.trim() ? '\n\n---\n\n' : ''}${managedBlock}`;
        return { ...previous, notes: nextNotes };
      });
      markDirty();
      setHubSyncState({ at: new Date().toISOString(), scope: 'full-sync' });
      if (!quiet) showSuccess('RedaktionsHub-Daten synchronisiert');
    } catch (err: any) { if (!quiet) showError(err.message); }
    finally { setIsImportingHub(false); }
  };

  const updateForm = (key: string, value: any) => {
    setForm((p: any) => ({ ...p, [key]: value }));
    markDirty();
  };

  const handleInlineSaved = (result: any) => {
    const snapshot = result?.episode;
    if (snapshot?.updatedAt) setWorkflowUpdatedAt(snapshot.updatedAt);
    if (snapshot) setEpisode((previous: any) => ({ ...previous, ...snapshot }));
    // Ein gespeichertes Metadatenfeld darf ungespeicherte Skript-/Technik-
    // Änderungen nicht als gespeichert markieren. Gesamtspeichern bestätigt alles.
  };

  useEffect(() => {
    const onRealtime = (raw: Event) => {
      const event = (raw as CustomEvent).detail;
      if (!event) return;
      const matchesEpisode = event.episodeId === id;
      const matchesIdea = event.payload?.ideaId && event.payload.ideaId === linkedIdeaId;
      if (event.type === 'editorial.idea.updated' && (matchesEpisode || matchesIdea)) {
        setHubSyncState({ at: event.timestamp || new Date().toISOString(), scope: event.payload?.scope || 'hub', changedBy: event.payload?.changedBy });
        void loadHubData();
        if (linkedIdeaId) void handleImportFromHub(true);
        return;
      }
      if (!matchesEpisode) return;
      if (event.type === 'episode.field.updated') {
        const { field, value, updatedAt } = event.payload || {};
        if (updatedAt) setWorkflowUpdatedAt(updatedAt);
        setEpisode((previous: any) => ({ ...previous, [field]: value, updatedAt }));
        if (field === 'blocks') setBlocks(Array.isArray(value) ? value : []);
        else if (field === 'technicalData') setTechnicalData(value || {});
        else if (field === 'productionInfo') setProductionInfo(value || '');
        else if (field === 'showNotes') setShowNotes(value || '');
        else if (field === 'altDuration') setAltDuration(value == null ? '' : String(value));
        else setForm((previous: any) => ({ ...previous, [field]: ['hosts', 'guests'].includes(field) && Array.isArray(value) ? value.join(', ') : value }));
      }
      if (event.type === 'episode.rollback.completed' && event.payload?.episode) {
        const snapshot = event.payload.episode;
        setEpisode((previous: any) => ({ ...previous, ...snapshot }));
        setWorkflowUpdatedAt(snapshot.updatedAt);
        setForm((previous: any) => ({ ...previous, ...snapshot, hosts: (snapshot.hosts || []).join(', '), guests: (snapshot.guests || []).join(', ') }));
        setBlocks(snapshot.blocks || []);
        setProductionInfo(snapshot.productionInfo || '');
        setShowNotes(snapshot.showNotes || '');
        setTechnicalData(snapshot.technicalData || {});
      }
      if (event.type === 'episode.sponsoring.booked') { void loadAdBookings(); void loadV2Bookings(); }
    };
    window.addEventListener('podcore:realtime', onRealtime);
    return () => window.removeEventListener('podcore:realtime', onRealtime);
  }, [id, linkedIdeaId]);

  const updateTechnical = (key: string, value: string) => {
    setTechnicalData(prev => ({ ...prev, [key]: value }));
    markDirty();
  };

  const applyTechnicalProfile = () => {
    const profile = technicalProfiles.find(item => item.id === selectedTechnicalProfileId);
    if (!profile) return;
    setTechnicalData(previous => ({ ...previous, ...profile.values }));
    markDirty();
    showSuccess(`Technik-Profil „${profile.name}“ übernommen`);
  };

  const resetTechnicalToGlobalStandard = () => {
    setTechnicalData(previous => ({ ...previous, ...technicalDefaultsForEpisode }));
    setSelectedTechnicalProfileId('global-standard');
    markDirty();
    showSuccess('Technikwerte auf den globalen Standard zurückgesetzt');
  };

  const handleSave = async (): Promise<boolean> => {
    if (!id || savingRef.current || !can('canEditEpisodes')) return false;
    if (!String(form.title || '').trim()) { showError('Bitte einen Episodentitel eingeben.'); return false; }
    const revisionAtStart = changeRevision.current;
    savingRef.current = true;
    setIsSaving(true);
    try {
      const updated = await episodesApi.update(id, {
        ...form,
        number: form.number ? parseInt(form.number) : null,
        hosts: form.hosts ? form.hosts.split(',').map((h: string) => h.trim()).filter(Boolean) : [],
        guests: form.guests ? form.guests.split(',').map((g: string) => g.trim()).filter(Boolean) : [],
        blocks,
        productionInfo,
        showNotes,
        altDuration: altDuration ? parseInt(altDuration) : null,
        technicalData,
      });
      setEpisode(updated);
      setWorkflowUpdatedAt(updated.updatedAt);
      setScriptReady(updated.scriptReady || false);
      if (changeRevision.current === revisionAtStart) setIsDirty(false);
      setLastSavedAt(new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
      showSuccess('Episode gespeichert');
      return true;
    } catch (err: any) { showError(err.message); return false; }
    finally { savingRef.current = false; setIsSaving(false); }
  };
  saveHandlerRef.current = handleSave;

  // Kurzes debounce-Autosave: Der manuelle Speichern-Button und Strg/⌘+S
  // bleiben erhalten. Sichtbarkeitsswechsel speichern zusätzlich, weil
  // beforeunload auf mobilen Browsern nicht zuverlässig ausgelöst wird.
  useEffect(() => {
    if (!isDirty || changeTick === 0 || !can('canEditEpisodes')) return;
    const timer = window.setTimeout(() => { void saveHandlerRef.current(); }, 1400);
    return () => window.clearTimeout(timer);
  }, [changeTick, isDirty, can]);

  useEffect(() => {
    const saveWhenHidden = () => {
      if (document.visibilityState === 'hidden' && isDirty && can('canEditEpisodes')) {
        void saveHandlerRef.current();
      }
    };
    document.addEventListener('visibilitychange', saveWhenHidden);
    return () => document.removeEventListener('visibilitychange', saveWhenHidden);
  }, [isDirty, can]);

  const handleExportPdf = async () => {
    if (!id) return;
    if (isDirty && !(await handleSave())) return;
    setIsExporting(true);
    try {
      const params = new URLSearchParams();
      if (pdfLayoutId) params.set('layoutId', pdfLayoutId);
      if (pdfDocTitle) params.set('documentTitle', encodeURIComponent(pdfDocTitle));
      if (addNotesPage) params.set('addNotesPage', '1');
      if (useClassicLayout) params.set('classicLayout', '1');
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await fetch(`/api/episodes/${id}/export-pdf${qs}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `PDF-Export fehlgeschlagen (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const defaultName = `episode-${episode?.number || id}`;
      a.download = pdfFileName ? `${pdfFileName.replace(/\.pdf$/i, '')}.pdf` : `${defaultName}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      showSuccess('PDF exportiert');
    } catch (err: any) { showError(err.message); }
    finally { setIsExporting(false); }
  };

  // --- Episode Editor Pro: Time Calculation ---
  // Regieanweisungen in [eckigen Klammern] werden aus der Sprechzeit herausgerechnet.
  // Beispiele: [Pause 3s], [Einspieler starten], [lachen]
  const calculateDuration = (text: string, blockType?: string, questions?: any[]) => {
    // interview_questions: Fragen-Sprechzeit + konfigurierbare Antwortzeit pro Frage
    if (blockType === 'interview_questions' && questions && questions.length > 0) {
      let total = 0;
      for (const q of questions) {
        // Sprechzeit der Frage (Moderator liest sie vor)
        const qWords = (q.question || '').replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim().split(/\s+/).filter((w: string) => w.length > 0).length;
        const qSpeakTime = Math.ceil(qWords / 2.5);
        // Antwortzeit: manuell gesetzt oder Standard 90 Sekunden
        const answerTime = q.answerDuration ?? 90;
        total += qSpeakTime + answerTime;
      }
      return total;
    }
    if (!text) return 0;
    // HTML-Tags entfernen
    let plainText = text.replace(/<[^>]*>?/gm, '').trim();
    if (!plainText) return 0;
    // Regieanweisungen [in eckigen Klammern] entfernen — fließen NICHT in Sprechzeit ein
    const speakerText = plainText.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!speakerText) return 0;
    // Standard: 150 Wörter/Minute → 2.5 Wörter/Sekunde
    const words = speakerText.split(/\s+/).filter(w => w.length > 0).length;
    return Math.ceil(words / 2.5);
  };

  // Regieanweisungen im Text für die Vorschau hervorheben
  const highlightDirections = (html: string): string => {
    if (!html) return html;
    // Regieanweisungen [in eckigen Klammern] mit Span umhüllen
    return html.replace(
      /\[([^\]]+)\]/g,
      '<span class="stage-direction" title="Regieanweisung – wird nicht als Sprechzeit gerechnet">[$1]</span>'
    );
  };

  // Wortanzahl nur für Sprechertext (ohne Regieanweisungen)
  const getSpeakerWordCount = (html: string): number => {
    if (!html) return 0;
    const plain = html.replace(/<[^>]*>?/gm, '').replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
    return plain ? plain.split(/\s+/).filter(w => w.length > 0).length : 0;
  };

  const getDirectionCount = (html: string): number => {
    if (!html) return 0;
    return (html.match(/\[[^\]]*\]/g) || []).length;
  };

  const addBlock = (type: string) => {
    const isStructuredInterview = type === 'interview_questions';
    const newBlock = {
      id: Math.random().toString(36).slice(2),
      type,
      title: BLOCK_TYPES.find(b => b.value === type)?.label || type,
      content: '',
      duration: null,
      order: blocks.length,
      assetId: null,
      assetName: null,
      ...(isStructuredInterview ? {
        partnerId: null,
        partnerName: '',
        partnerCompany: '',
        partnerRole: '',
        questions: [],
      } : {}),
    };
    setBlocks(prev => [...prev, newBlock]);
    markDirty();
  };

  const updateBlock = (blockId: string, key: string, value: any) => {
    setBlocks(prev => prev.map(b => {
      if (b.id === blockId) {
        const updated = { ...b, [key]: value };
        // Auto-calculate duration if content changed and no manual duration set
        if (!b.manualDuration) {
          if (b.type === 'interview_questions' && (key === 'questions' || key === 'content')) {
            const qs = key === 'questions' ? value : b.questions;
            updated.duration = calculateDuration('', 'interview_questions', qs || []);
          } else if (key === 'content') {
            updated.duration = calculateDuration(value);
          }
        }
        return updated;
      }
      return b;
    }));
    markDirty();
  };

  const removeBlock = (blockId: string) => {
    setBlocks(prev => prev.filter(b => b.id !== blockId));
    markDirty();
  };

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const idx = blocks.findIndex(b => b.id === blockId);
    if (idx === -1) return;
    const newBlocks = [...blocks];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= newBlocks.length) return;
    [newBlocks[idx], newBlocks[targetIdx]] = [newBlocks[targetIdx], newBlocks[idx]];
    setBlocks(newBlocks);
    markDirty();
  };

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!form.tags.includes(tagInput.trim())) {
        updateForm('tags', [...form.tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    updateForm('tags', form.tags.filter((t: string) => t !== tag));
  };

  // --- Media Library Integration ---
  const openMediaPicker = (blockId: string) => {
    setMediaTargetBlock(blockId);
    setShowMediaModal(true);
    loadMedia();
  };

  const loadMedia = async () => {
    try {
      const assets = await mediaApi.list({ search: mediaSearch || undefined });
      setMediaList(assets);
    } catch (err: any) { showError(err.message); }
  };

  useEffect(() => { if (showMediaModal) loadMedia(); }, [mediaSearch]);

  const selectMedia = (asset: any) => {
    if (!mediaTargetBlock) return;
    setBlocks(prev => prev.map(b => b.id === mediaTargetBlock ? { 
      ...b, 
      assetId: asset.id, 
      assetName: asset.name,
      duration: asset.duration || b.duration, // Use asset duration if available
      manualDuration: true
    } : b));
    setShowMediaModal(false);
    setMediaTargetBlock(null);
    markDirty();
  };

  const handleToggleScriptReady = async () => {
    if (!id) return;
    if (isDirty && !(await handleSave())) return;
    setIsTogglingScriptReady(true);
    try {
      const newVal = !scriptReady;
      const updated = await episodesApi.update(id, { scriptReady: newVal });
      setEpisode(updated);
      setScriptReady(updated.scriptReady || false);
      showSuccess(newVal ? 'Script als fertig markiert ✓' : 'Script-fertig-Status zurückgesetzt');
    } catch (err: any) { showError(err.message); }
    finally { setIsTogglingScriptReady(false); }
  };

  // ── Template Handlers ────────────────────────────────────────────────────
  const handleLoadTemplates = async () => {
    setIsLoadingTemplates(true);
    try {
      const res = await episodeTemplatesApi.list();
      // api.get() gibt bereits data.data zurück (unwrapped), daher direkt als Array verwenden
      setTemplates(Array.isArray(res) ? res : ((res as any)?.data || []));
    } catch (err: any) { showError(err.message); }
    finally { setIsLoadingTemplates(false); }
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim()) { showError('Bitte einen Namen eingeben'); return; }
    setIsSavingTemplate(true);
    try {
      await episodeTemplatesApi.create({
        name: templateName.trim(),
        description: templateDescription.trim() || null,
        blocks: blocks,
      });
      showSuccess('Vorlage gespeichert');
      setShowTemplateSaveModal(false);
      setTemplateName('');
      setTemplateDescription('');
    } catch (err: any) { showError(err.message); }
    finally { setIsSavingTemplate(false); }
  };

  const handleApplyTemplate = (template: any) => {
    const blockCount = (template.blocks || []).length;
    if (!confirm(`Vorlage "${template.name}" laden?\n\n${blockCount} Block(s) werden übernommen. Aktuelle Blöcke werden ersetzt.`)) return;
    const newBlocks = (template.blocks || []).map((b: any, i: number) => ({
      ...b,
      id: `block_${Date.now()}_${i}`,
      content: b.content !== undefined ? b.content : '',
    }));
    setBlocks(newBlocks);
    markDirty();
    setShowTemplateLoadModal(false);
    showSuccess(`Vorlage "${template.name}" geladen (${blockCount} Blöcke)`);
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (!confirm('Vorlage wirklich löschen?')) return;
    try {
      await episodeTemplatesApi.delete(templateId);
      setTemplates(prev => prev.filter(t => t.id !== templateId));
      showSuccess('Vorlage gelöscht');
    } catch (err: any) { showError(err.message); }
  };

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin text-accent-purple" size={32} /></div>;
  if (!episode) return <div className="card text-center py-12"><p className="text-text-secondary">Episode nicht gefunden.</p></div>;

  const statusInfo = STATUS_OPTIONS.find(s => s.value === form.status) || STATUS_OPTIONS[0];
  const totalDuration = blocks.reduce((sum, b) => sum + (b.duration || 0), 0);
  const interviewBlocks = blocks.filter((block: any) => block.type === 'interview_questions');
  const interviewQuestionCount = interviewBlocks.reduce((total: number, block: any) => total + (block.questions || []).length, 0);
  const interviewBlocksMissingPartner = interviewBlocks.filter((block: any) => !block.partnerId).length;
  const interviewBlocksWithoutQuestions = interviewBlocks.filter((block: any) => !(block.questions || []).some((question: any) => String(question.question || '').trim())).length;
  const localInterviewQuestionCount = interviewBlocks.reduce((total: number, block: any) => total + (block.questions || []).filter((question: any) => !question.sourceQuestionId).length, 0);
  const openInterviewApprovalCount = interviewBlocks.reduce((total: number, block: any) => total + (block.questions || []).filter((question: any) => question.sourceQuestionId && !question.approved).length, 0);
  const interviewApprovalOutstandingCount = localInterviewQuestionCount + openInterviewApprovalCount;
  const interviewBasicsComplete = interviewBlocksMissingPartner === 0 && interviewBlocksWithoutQuestions === 0;
  const episodeApprovalBlockedByInterview = interviewBlocks.length > 0 && (!interviewBasicsComplete || (interviewApprovalRequired && interviewApprovalOutstandingCount > 0));
  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h > 0 ? h + ':' : ''}${m < 10 && h > 0 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  return (
    <div className={`episode-workspace space-y-5 pb-20 ${focusMode ? 'episode-focus' : ''}`}>
      {/* Header */}
      <div className="editor-actionbar flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              if (isDirty && !window.confirm('Ungespeicherte Episodenänderungen verwerfen und zurückgehen?')) return;
              if (linkedPlanItemId) {
                const params = new URLSearchParams();
                params.set('tab', 'season-planning');
                if (episode?.seasonId) params.set('seasonId', episode.seasonId);
                navigate(`/editorial?${params.toString()}`);
              } else {
                navigate('/episodes');
              }
            }}
            aria-label="Zurück zur Episodenübersicht oder Planung"
            className="p-2 hover:bg-obsidian-800 rounded-lg text-text-muted transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
              {episode.number ? `#${episode.number}` : 'Neu'} — {form.title || 'Unbenannte Episode'}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-1" role="status">
              <span className={`badge text-xs ${statusInfo.color}`}>{statusInfo.label}</span>
              <span className="text-text-muted text-xs flex items-center gap-1"><Clock size={12} /> {formatTime(totalDuration)} gesamt</span>
              {scriptReady && <span className="text-accent-green text-xs flex items-center gap-1"><CheckSquare size={12} /> Script fertig</span>}
              {isDirty && <span className="text-accent-orange text-xs">● Ungespeicherte Änderungen</span>}
              {!isDirty && lastSavedAt && <span className="text-text-muted text-xs">Gespeichert um {lastSavedAt}</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button type="button" aria-pressed={focusMode} onClick={() => setFocusMode(previous => !previous)} className="btn-secondary text-sm" title="Zusatzinformationen ausblenden und mehr Platz zum Schreiben schaffen">
            <FileEdit size={16} /> {focusMode ? 'Normalansicht' : 'Fokusmodus'}
          </button>
          {can('canManageTrash') && (
            <button onClick={() => navigate('/admin?tab=trash&type=episode')} className="btn-secondary" title="Gelöschte Episoden anzeigen und – mit entsprechender Berechtigung – wiederherstellen">
              <Trash2 size={16} />
              <span className="hidden sm:inline">Papierkorb</span>
            </button>
          )}
          {can('canViewEpisodes') && (
            <button type="button" onClick={() => setShowPdfOptions(true)} className="btn-secondary"><Download size={16} /> PDF exportieren</button>
          )}
          {can('canEditEpisodes') && (
            <>
              <button
                onClick={handleToggleScriptReady}
                disabled={isTogglingScriptReady}
                title={scriptReady ? 'Script-fertig-Status zurücksetzen' : 'Script als fertig markieren'}
                className={`btn-secondary flex items-center gap-2 ${scriptReady ? 'border-accent-green text-accent-green hover:bg-accent-green/10' : 'hover:border-accent-green hover:text-accent-green'}`}
              >
                {isTogglingScriptReady ? <Loader2 size={16} className="animate-spin" /> : scriptReady ? <CheckSquare size={16} /> : <Square size={16} />}
                <span className="hidden sm:inline">{scriptReady ? 'Script fertig' : 'Script fertig?'}</span>
              </button>
              <button onClick={handleSave} disabled={isSaving || !isDirty} className="btn-primary" title="Gesamte Episode speichern (Strg / ⌘ + S)">
                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                <span>Speichern</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Planung-Banner */}
      {linkedPlanItemId && (
        <div className="flex items-center justify-between p-3 bg-accent-purple/10 border border-accent-purple/30 rounded-lg">
          <div className="flex items-center gap-3">
            <Target className="text-accent-purple" size={18} />
            <div>
              <p className="text-sm font-bold text-accent-purple">Strategische Staffelplanung</p>
              <p className="text-[10px] text-text-muted">Diese Episode wurde aus der strategischen Planung erstellt und ist mit ihr verknüpft.</p>
            </div>
          </div>
          <button
            onClick={() => {
              const params = new URLSearchParams();
              params.set('tab', 'season-planning');
              if (episode?.seasonId) params.set('seasonId', episode.seasonId);
              navigate(`/editorial?${params.toString()}`);
            }}
            className="text-xs px-3 py-1.5 bg-accent-purple/20 text-accent-purple hover:bg-accent-purple/30 rounded-md transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft size={12} /> Zurück zur Planung
          </button>
        </div>
      )}

      {/* Klarer Hauptfluss: vier Phasen statt einer langen, gleichgewichteten Tab-Leiste. */}
      <nav aria-label="Episoden-Produktionsfluss" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {EDITOR_STAGES.map((stage, index) => {
          const availableTabs = stage.tabs.filter(tab => visibleEditorTabs.some(item => item.key === tab));
          if (!availableTabs.length) return null;
          const isActive = availableTabs.includes(activeTab as EditorTab);
          const targetTab = availableTabs.includes(activeTab as EditorTab) ? activeTab as EditorTab : availableTabs[0];
          return (
            <button
              key={stage.key}
              type="button"
              onClick={() => selectTab(targetTab)}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${isActive ? 'border-accent-purple/60 bg-accent-purple/15' : 'border-surface-border bg-surface-raised/50 hover:border-accent-purple/40'}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${isActive ? 'bg-accent-purple text-white' : 'bg-surface-overlay text-text-muted'}`}>{index + 1}</span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-text-primary truncate">{stage.label}</span>
                <span className="block text-[11px] text-text-muted truncate">{stage.hint}</span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* Detail tabs bleiben für präzise Arbeit verfügbar, sind aber klar als Werkzeuge eingeordnet. */}
      <div className="flex items-center gap-2 px-1 pt-1">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">Details</span>
        <span className="h-px flex-1 bg-surface-border" />
      </div>
      <nav aria-label="Episoden-Arbeitsbereiche" className="editor-tabs flex gap-1 p-1 rounded-xl flex-wrap">
        {visibleEditorTabs.map(tab => (
          <button
            key={tab.key}
            type="button"
            data-tutorial-id={`episode-tab-${tab.key}`}
            aria-current={activeTab === tab.key ? 'page' : undefined}
            title={tab.hint}
            onClick={() => selectTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === tab.key ? 'bg-accent-purple text-white' : 'text-text-secondary hover:text-text-primary'}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-sm text-text-muted">{EDITOR_TABS.find(tab => tab.key === activeTab)?.hint}</p>
        <div className="flex gap-2">
          {activeTab === 'hub' && <button type="button" onClick={() => selectTab('script')} className="btn-ghost text-sm">Weiter zum Skript</button>}
          {activeTab === 'script' && <button type="button" onClick={() => selectTab('production')} className="btn-ghost text-sm">Weiter zur Produktion</button>}
          {['production', 'technical', 'shownotes'].includes(activeTab) && <button type="button" onClick={() => selectTab('workflow')} className="btn-ghost text-sm"><ClipboardCheck size={15} /> Abnahme öffnen</button>}
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-5 ${focusMode ? '' : 'lg:grid-cols-3'}`}>
        {/* Left: Main Content */}
        <div className={`min-w-0 space-y-4 ${focusMode ? '' : 'lg:col-span-2'}`}>
          {activeTab === 'script' && (
            <div className="card">
              <div className="mb-4 rounded-lg border border-accent-purple/20 bg-accent-purple/5 px-3 py-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {connectionStatus === 'connected' ? <Wifi size={14} className="text-accent-green" /> : <WifiOff size={14} className="text-text-muted" />}
                  <span className={connectionStatus === 'connected' ? 'text-accent-green' : 'text-text-muted'}>
                    {connectionStatus === 'connected' ? 'Live-Zusammenarbeit aktiv' : 'Zusammenarbeit wird verbunden …'}
                  </span>
                  {otherUsers.length > 0 ? (
                    <span className="text-text-secondary">· {otherUsers.map(collaborator => collaborator.displayName).join(', ')} online</span>
                  ) : (
                    <span className="text-text-muted">· Keine weiteren Bearbeiter in dieser Episode</span>
                  )}
                </div>
                {lockMessage && (
                  <button onClick={clearLockMessage} className="mt-2 flex items-center gap-1.5 text-[11px] text-accent-orange hover:underline">
                    <Lock size={12} /> {lockMessage} (Hinweis schließen)
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-semibold text-text-primary">Episoden-Skript</h2>
                <div className="flex items-center gap-2 flex-wrap">
                  {can('canEditEpisodes') && <>
                  <label className="sr-only" htmlFor="episode-add-block">Skriptblock hinzufügen</label>
                  <select id="episode-add-block" className="input input-compact" value="" onChange={event => { if (event.target.value) addBlock(event.target.value); }}>
                    <option value="">+ Block hinzufügen …</option>
                    {BLOCK_TYPES.filter(bt => !bt.legacy).map(bt => <option key={bt.value} value={bt.value}>{bt.label}</option>)}
                  </select>
                  <button
                    onClick={() => { setShowTemplateSaveModal(true); }}
                    className="text-xs px-2 py-1 rounded-md bg-accent-purple/20 text-accent-purple hover:bg-accent-purple/30 transition-colors flex items-center gap-1"
                    title="Aktuelle Blöcke als Vorlage speichern"
                  >
                    <Save size={11} /> Vorlage speichern
                  </button>
                  <button
                    onClick={() => { handleLoadTemplates(); setShowTemplateLoadModal(true); }}
                    className="text-xs px-2 py-1 rounded-md bg-surface-raised text-text-secondary hover:bg-surface-overlay transition-colors flex items-center gap-1"
                    title="Vorlage laden"
                  >
                    <FolderOpen size={11} /> Vorlage laden
                  </button>
                  </>}
                </div>
              </div>

              {id && (
                <div className="mb-5 card">
                  <button
                    onClick={() => toggleMediaSection('media')}
                    className="w-full flex items-center justify-between mb-3 hover:opacity-80 transition-opacity"
                  >
                    <h3 className="font-semibold text-text-primary flex items-center gap-2">
                      <Music size={16} />
                      Medien & Audioquellen
                    </h3>
                    {expandedMediaSections['media'] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {expandedMediaSections['media'] && (
                    <EpisodeMediaManager episodeId={id} onAnalyze={() => { if (linkedIdeaId) void handleImportFromHub(true); }} />
                  )}
                </div>
              )}

              {blocks.length === 0 && <div className="rounded-xl border border-dashed border-surface-border bg-obsidian-800 p-6 text-center mb-4">
                <FileText size={26} className="mx-auto mb-2 text-text-muted" />
                <h3 className="font-semibold text-text-primary">Dein Ablauf beginnt hier</h3>
                <p className="my-2 text-sm text-text-secondary">Starte mit einem Intro, übernimm eine Vorlage oder wähle Interviewfragen aus der Recherche.</p>
                {can('canEditEpisodes') && <button type="button" onClick={() => addBlock('intro')} className="btn-primary text-sm"><Plus size={15} /> Intro hinzufügen</button>}
              </div>}

              {/* Block-Steuerung: Alle auf-/zuklappen */}
              {blocks.length > 1 && (
                <div className="flex items-center justify-end gap-2 mb-1">
                  <span className="text-xs text-text-muted mr-auto">Regieanweisungen in <code className="bg-obsidian-800 px-1 rounded text-accent-amber">[eckigen Klammern]</code> werden nicht als Sprechzeit gerechnet.</span>
                  <button onClick={expandAll} className="text-[10px] text-text-muted hover:text-text-primary px-2 py-1 rounded bg-obsidian-800 border border-surface-border transition-colors">Alle aufklappen</button>
                  <button onClick={collapseAll} className="text-[10px] text-text-muted hover:text-text-primary px-2 py-1 rounded bg-obsidian-800 border border-surface-border transition-colors">Alle zuklappen</button>
                </div>
              )}

              {/* Werbemarker: Pre-Roll vor erstem Block */}
              {adBookings.filter(b => b.position === 'pre-roll').length > 0 && (
                <div className="flex items-center gap-3 py-1">
                  <div className="flex-1 h-px bg-accent-orange/30" />
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-accent-orange/15 border border-accent-orange/30">
                    <Megaphone size={11} className="text-accent-orange" />
                    <span className="text-[10px] font-bold text-accent-orange uppercase tracking-wider">Pre-Roll</span>
                    {adBookings.filter(b => b.position === 'pre-roll').map(b => (
                      <span key={b.id} className="text-[10px] text-accent-orange/80 ml-1">{b.sponsor_name}</span>
                    ))}
                  </div>
                  <div className="flex-1 h-px bg-accent-orange/30" />
                </div>
              )}

              <div className="space-y-3">
                {blocks.map((block, idx) => {
                  const bt = BLOCK_TYPES.find(b => b.value === block.type) || BLOCK_TYPES[BLOCK_TYPES.length-1];
                  const isCollapsed = !!collapsedBlocks[block.id];
                  const wordCount = getSpeakerWordCount(block.content || '');
                  const dirCount = getDirectionCount(block.content || '');
                  const collaboratorLocked = isLockedByOther(block.id);
                  const blockLocked = !can('canEditEpisodes') || collaboratorLocked;
                  const blockEditors = getBlockCollaborators(block.id);
                  return (
                    <div key={block.id} className={`border rounded-xl overflow-hidden group transition-all ${blockLocked ? 'border-accent-orange/50 shadow-[0_0_0_1px_rgba(249,115,22,0.12)]' : (isCollapsed ? 'border-surface-border/60' : 'border-surface-border')}`}>
                      {/* Block-Header */}
                      <div className={`flex items-center gap-3 px-4 py-3 ${bt.bg} ${isCollapsed ? 'rounded-xl' : ''}`}>
                        <span className="text-text-muted text-xs shrink-0" title="Reihenfolge im Skript">{idx + 1}.</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${bt.color} px-1.5 py-0.5 rounded bg-black/20 shrink-0`}>{bt.label}</span>
                        <input
                          type="text"
                          value={block.title}
                          disabled={blockLocked}
                          onFocus={() => beginEditing(block.id)}
                          onChange={e => updateBlock(block.id, 'title', e.target.value)}
                          className="flex-1 bg-transparent text-text-primary text-sm font-medium focus:outline-none min-w-0"
                          placeholder="Titel..."
                        />
                        {blockEditors.length > 0 && (
                          <div className="flex items-center gap-1 shrink-0" title="Bearbeiter in diesem Block">
                            {blockEditors.slice(0, 3).map(collaborator => <span key={collaborator.userId} className="inline-flex items-center gap-1 rounded-full bg-accent-purple/15 px-1.5 py-0.5 text-[10px] text-accent-purple"><span className="h-1.5 w-1.5 rounded-full bg-accent-purple" />{collaborator.displayName}</span>)}
                          </div>
                        )}
                        {collaboratorLocked && <span className="inline-flex items-center gap-1 rounded-full bg-accent-orange/15 px-1.5 py-0.5 text-[10px] text-accent-orange" title={`Gesperrt von ${locks[block.id]?.displayName || 'anderem Nutzer'}`}><Lock size={10} /> {locks[block.id]?.displayName || 'in Bearbeitung'}</span>}
                        {/* Wort-/Regieanweisungs-Info (nur wenn nicht collapsed) */}
                        {!isCollapsed && block.content && (
                          <div className="flex items-center gap-2 shrink-0">
                            {wordCount > 0 && (
                              <span className="text-[10px] text-text-muted bg-black/20 px-1.5 py-0.5 rounded" title="Sprecherwörter">
                                {wordCount} W
                              </span>
                            )}
                            {dirCount > 0 && (
                              <span className="text-[10px] text-accent-amber bg-accent-amber/10 px-1.5 py-0.5 rounded" title="Regieanweisungen">
                                {dirCount} R
                              </span>
                            )}
                          </div>
                        )}
                        <div className="flex items-center gap-2 shrink-0">
                          {/* Dauer-Eingabe */}
                          <div className="flex items-center gap-1 bg-black/20 rounded px-2 py-1" title={block.manualDuration ? 'Manuell gesetzt' : 'Auto-berechnet aus Sprechertext'}>
                            <Clock size={12} className={block.manualDuration ? 'text-accent-orange' : 'text-text-muted'} />
                            <input
                              type="number"
                              value={block.duration || ''}
                              disabled={blockLocked}
                              onFocus={() => beginEditing(block.id)}
                              onChange={e => {
                                updateBlock(block.id, 'duration', e.target.value ? parseInt(e.target.value) : 0);
                                updateBlock(block.id, 'manualDuration', true);
                              }}
                              className="w-12 bg-transparent text-text-secondary text-xs text-center focus:outline-none"
                              placeholder="Sek."
                            />
                            <span className="text-[9px] text-text-muted">s</span>
                            {!block.manualDuration && <Cpu size={10} className="text-accent-blue opacity-50" />}
                          </div>
                          {/* Collapse-Toggle */}
                          <button
                            onClick={() => toggleBlockCollapse(block.id)}
                            className="p-1 text-text-muted hover:text-text-primary transition-colors"
                            title={isCollapsed ? 'Aufklappen' : 'Zuklappen'}
                          >
                            {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                          </button>
                          {/* Reihenfolge + Löschen */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => moveBlock(block.id, 'up')} disabled={blockLocked || idx === 0} className="p-1 text-text-muted hover:text-text-primary disabled:opacity-30" title="Nach oben"><ChevronUp size={14} /></button>
                            <button onClick={() => moveBlock(block.id, 'down')} disabled={blockLocked || idx === blocks.length - 1} className="p-1 text-text-muted hover:text-text-primary disabled:opacity-30" title="Nach unten"><ChevronDown size={14} /></button>
                            <button onClick={() => removeBlock(block.id)} disabled={blockLocked} className="p-1 text-text-muted hover:text-accent-red disabled:opacity-30" title="Block löschen"><Trash2 size={14} /></button>
                          </div>
                        </div>
                      </div>

                      {/* Block-Body (ausklappbar) */}
                      {!isCollapsed && (
                        <div className="bg-obsidian-900 p-1" onMouseDown={() => beginEditing(block.id)}>
                          {/* ── interview_questions: Strukturierter Fragen-Block ── */}
                          {block.type === 'interview_questions' ? (
                            <div className="p-3 space-y-3">
                              {/* Partner-Auswahl und -Status */}
                              <div className="space-y-2 px-3 py-2 bg-accent-purple/10 rounded-lg border border-accent-purple/20">
                                <div className="flex items-center gap-3">
                                  <MessageSquare size={14} className="text-accent-purple shrink-0" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-text-primary">{block.partnerName || 'Interview-Partner auswählen'}</p>
                                    {(block.partnerCompany || block.partnerRole) && (
                                      <p className="text-xs text-text-muted">{[block.partnerRole, block.partnerCompany].filter(Boolean).join(' · ')}</p>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-accent-purple bg-accent-purple/20 px-2 py-0.5 rounded-full">
                                    {(block.questions || []).length} Fragen
                                  </span>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-2">
                                  <select
                                    value={block.partnerId || ''}
                                    onFocus={() => { if (!hubInterviews.length) void loadHubData(); }}
                                    onChange={(event) => handleAssignInterviewPartnerToBlock(block.id, event.target.value)}
                                    className="flex-1 bg-obsidian-900 border border-accent-purple/30 rounded px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent-purple"
                                  >
                                    <option value="">Interview-Partner auswählen …</option>
                                    {hubInterviews.map((partner: any) => (
                                      <option key={partner.id} value={partner.id}>{partner.name}{partner.company ? ` · ${partner.company}` : ''}</option>
                                    ))}
                                  </select>
                                  {block.partnerId && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const partner = hubInterviews.find((item: any) => item.id === block.partnerId);
                                        if (partner) handleAddInterviewBlock(partner);
                                      }}
                                      className="btn-ghost text-xs py-1.5 px-2"
                                      title="Fragen des gewählten Partners erneut aus dem Redaktionshub übernehmen"
                                    >
                                      <RefreshCw size={12} /> Fragen aktualisieren
                                    </button>
                                  )}
                                </div>
                                {!block.partnerId && <p className="text-[11px] text-accent-orange">Wähle einen Partner, damit dessen Fragen übernommen und manuelle Fragen im Redaktionshub gespeichert werden können.</p>}
                              </div>
                              {/* Zeiterfassung-Info */}
                              <div className="flex items-center gap-2 px-3 py-1.5 bg-obsidian-800 rounded-lg text-xs text-text-muted">
                                <Timer size={12} className="text-accent-blue" />
                                <span>Zeitberechnung: Sprechzeit der Fragen + konfigurierbare Antwortzeit pro Frage</span>
                                <span className="ml-auto text-accent-blue font-medium">
                                  {formatTime(calculateDuration('', 'interview_questions', block.questions || []))}
                                </span>
                              </div>
                              {/* Fragen-Liste */}
                              {(block.questions || []).length === 0 ? (
                                <div className="text-center py-6 text-text-muted text-sm">
                                  <HelpCircle size={24} className="mx-auto mb-2 opacity-40" />
                                  <p>Es sind noch keine Fragen im Block. Wähle einen Partner oder lege direkt eine eigene Frage an.</p>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  {(block.questions || []).map((q: any, qIdx: number) => (
                                    <div key={q.id || qIdx} className="border border-surface-border rounded-lg overflow-hidden">
                                      <div className="flex items-start gap-3 p-3 bg-obsidian-800">
                                        <span className="text-[10px] font-bold text-accent-purple bg-accent-purple/20 px-1.5 py-0.5 rounded shrink-0 mt-0.5">F{qIdx + 1}</span>
                                        <div className="flex-1 min-w-0 space-y-2">
                                          <textarea
                                            value={q.question || ''}
                                            disabled={blockLocked}
                                            onFocus={() => beginEditing(block.id)}
                                            onChange={(event) => updateInterviewBlockQuestion(block, qIdx, { question: event.target.value })}
                                            placeholder="Interview-Frage eingeben …"
                                            rows={2}
                                            className="w-full resize-y bg-obsidian-900 border border-surface-border rounded px-2.5 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-accent-purple"
                                          />
                                          <div className="flex flex-wrap items-center gap-2">
                                            <input
                                              type="text"
                                              value={q.category || ''}
                                              disabled={blockLocked}
                                              onFocus={() => beginEditing(block.id)}
                                              onChange={(event) => updateInterviewBlockQuestion(block, qIdx, { category: event.target.value })}
                                              placeholder="Kategorie (optional)"
                                              className="w-40 max-w-full bg-obsidian-900 border border-surface-border rounded px-2 py-1 text-[11px] text-text-secondary placeholder:text-text-muted/60 focus:outline-none focus:border-accent-purple"
                                            />
                                            {q.approved ? (
                                              <span className="badge bg-accent-green/20 text-accent-green text-[10px]">Freigegeben</span>
                                            ) : q.approvalStatus === 'angefragt' ? (
                                              <span className="badge bg-accent-orange/20 text-accent-orange text-[10px]">Freigabe angefragt</span>
                                            ) : q.sourceQuestionId ? (
                                              <span className="badge bg-surface-overlay text-text-muted text-[10px]">Noch offen</span>
                                            ) : (
                                              <span className="badge bg-accent-purple/15 text-accent-purple text-[10px]">Lokale Frage</span>
                                            )}
                                            {q.sourceModified && <span className="text-[10px] text-accent-orange">Bearbeitet – erneut im Hub speichern</span>}
                                          </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2 shrink-0">
                                          <div className="flex items-center gap-1" title="Geschätzte Antwortzeit in Sekunden">
                                            <Clock size={11} className="text-accent-blue" />
                                            <input
                                              type="number"
                                              value={q.answerDuration ?? 90}
                                              onChange={event => updateInterviewBlockQuestion(block, qIdx, { answerDuration: parseInt(event.target.value) || 0 })}
                                              className="w-14 bg-obsidian-900 border border-surface-border rounded px-1.5 py-0.5 text-xs text-center text-text-secondary focus:outline-none focus:border-accent-blue"
                                              min="0"
                                              max="600"
                                            />
                                            <span className="text-[9px] text-text-muted">s</span>
                                          </div>
                                          <div className="flex items-center gap-1">
                                            <button onClick={() => moveInterviewBlockQuestion(block, qIdx, -1)} disabled={blockLocked || qIdx === 0} className="p-1 text-text-muted hover:text-accent-purple disabled:opacity-30" title="Frage nach oben"><ArrowUp size={12} /></button>
                                            <button onClick={() => moveInterviewBlockQuestion(block, qIdx, 1)} disabled={blockLocked || qIdx === (block.questions || []).length - 1} className="p-1 text-text-muted hover:text-accent-purple disabled:opacity-30" title="Frage nach unten"><ArrowDown size={12} /></button>
                                            {!q.sourceQuestionId && can('canEditInterviews') && <button onClick={() => saveManualInterviewQuestionToHub(block, qIdx)} className="p-1 text-text-muted hover:text-accent-cyan" title="Im Redaktionshub speichern"><Save size={12} /></button>}
                                            {q.sourceQuestionId && can('canRequestApproval') && !q.approved && q.approvalStatus !== 'angefragt' && <button onClick={() => requestInterviewBlockQuestionApproval(block, qIdx)} className="p-1 text-text-muted hover:text-accent-orange" title="Freigabe anfordern"><UserCheck size={12} /></button>}
                                            <button
                                              disabled={blockLocked}
                                              onClick={() => updateBlock(block.id, 'questions', (block.questions || []).filter((_: any, index: number) => index !== qIdx))}
                                              className="p-1 text-text-muted hover:text-accent-red"
                                              title="Frage entfernen"
                                            ><Trash2 size={12} /></button>
                                          </div>
                                        </div>
                                      </div>
                                      <div className="px-3 pb-2 pt-1 bg-obsidian-900">
                                        <input
                                          type="text"
                                          value={q.notes || ''}
                                          disabled={blockLocked}
                                          onFocus={() => beginEditing(block.id)}
                                          onChange={event => updateInterviewBlockQuestion(block, qIdx, { notes: event.target.value })}
                                          placeholder="Moderations-Notiz (intern, nicht im PDF) …"
                                          className="w-full bg-transparent text-xs text-text-muted focus:outline-none focus:text-text-primary placeholder:text-text-muted/50"
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <button
                                disabled={blockLocked}
                                onClick={() => addManualInterviewQuestion(block)}
                                className="w-full py-2 border border-dashed border-accent-purple/30 rounded-lg text-xs text-accent-purple hover:bg-accent-purple/5 transition-colors flex items-center justify-center gap-1"
                              >
                                <Plus size={12} /> Frage manuell hinzufügen
                              </button>
                            </div>
                          ) : (
                            <>
                              {/* ── Ad-Block: Vorplanungs-Hinweis mit optionaler Sponsor-Verlinkung ── */}
                              {block.type === 'ad' && (
                                <div className="px-4 py-3 border-b border-surface-border/50 bg-accent-orange/5">
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                      <Megaphone size={13} className="text-accent-orange" />
                                      <span className="text-xs font-semibold text-accent-orange">Werbeplatzierung</span>
                                      <span className="text-[10px] px-1.5 py-0.5 bg-accent-orange/20 text-accent-orange/80 rounded">Vorplanung</span>
                                    </div>
                                    {block.linkedSponsorId && (() => {
                                      const sp = allSponsors.find((s: any) => s.id === block.linkedSponsorId);
                                      return sp ? (
                                        <a
                                          href={`/sponsors/${sp.id}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="flex items-center gap-1 text-[10px] text-accent-orange/70 hover:text-accent-orange transition-colors"
                                          title="Sponsor-Profil öffnen"
                                        >
                                          <ExternalLink size={9} /> Sponsor-Profil
                                        </a>
                                      ) : null;
                                    })()}
                                  </div>

                                  {/* Hinweis-Banner */}
                                  <div className="flex items-start gap-2 p-2 mb-3 bg-accent-orange/10 border border-accent-orange/20 rounded text-[10px] text-accent-orange/80">
                                    <Info size={11} className="mt-0.5 shrink-0" />
                                    <span>Dieser Block markiert eine geplante Werbeplatzierung im Script. Die eigentliche Buchung und Abrechnung erfolgt im Sponsoren-Bereich.</span>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="text-[10px] text-text-muted uppercase mb-1 block">Position</label>
                                      <select
                                        value={block.adPosition || 'mid-roll'}
                                        disabled={blockLocked}
                                        onChange={e => updateBlock(block.id, 'adPosition', e.target.value)}
                                        className="input text-xs py-1"
                                      >
                                        <option value="pre-roll">Pre-Roll</option>
                                        <option value="mid-roll">Mid-Roll</option>
                                        <option value="post-roll">Post-Roll</option>
                                        <option value="folgensponsor">Folgensponsor (Exklusiv)</option>
                                      </select>
                                    </div>
                                    <div>
                                      <label className="text-[10px] text-text-muted uppercase mb-1 block">Sponsor verlinken <span className="normal-case text-text-muted/60">(optional)</span></label>
                                      <select
                                        value={block.linkedSponsorId || ''}
                                        disabled={blockLocked}
                                        onChange={e => updateBlock(block.id, 'linkedSponsorId', e.target.value)}
                                        className="input text-xs py-1"
                                      >
                                        <option value="">— Kein Sponsor verlinkt —</option>
                                        {allSponsors.filter((s: any) => s.status === 'aktiv' || !s.status).map((sp: any) => (
                                          <option key={sp.id} value={sp.id}>{sp.name}{sp.company ? ` (${sp.company})` : ''}</option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>

                                  {/* Verlinkter Sponsor Info */}
                                  {block.linkedSponsorId && (() => {
                                    const sp = allSponsors.find((s: any) => s.id === block.linkedSponsorId);
                                    return sp ? (
                                      <div className="mt-2 flex items-center gap-2 p-2 bg-accent-orange/10 rounded text-[10px]">
                                        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: sp.color || '#f97316' }} />
                                        <span className="text-accent-orange font-medium">{sp.name}</span>
                                        {sp.company && <span className="text-text-muted">{sp.company}</span>}
                                        <span className={`ml-auto px-1.5 py-0.5 rounded text-[9px] ${
                                          sp.status === 'aktiv' ? 'bg-accent-green/20 text-accent-green' : 'bg-surface-overlay text-text-muted'
                                        }`}>{sp.status || 'unbekannt'}</span>
                                      </div>
                                    ) : null;
                                  })()}
                                </div>
                              )}
                              {['intro', 'outro', 'jingle'].includes(block.type) && (
                                <div className="px-4 py-2 border-b border-surface-border/50 flex items-center justify-between">
                                  <div className="flex items-center gap-2 text-xs text-text-muted">
                                    <Music size={12} />
                                    {block.assetName ? (
                                      <span className="text-accent-green font-medium">{block.assetName}</span>
                                    ) : (
                                      <span>Platzhalter: {block.title} ({block.duration}s)</span>
                                    )}
                                  </div>
                                  <button disabled={blockLocked} onClick={() => openMediaPicker(block.id)} className="text-[10px] text-accent-purple hover:underline disabled:opacity-40">Datei wählen</button>
                                </div>
                              )}
                              <RichTextEditor
                                value={block.content || ''}
                                onChange={html => updateBlock(block.id, 'content', html)}
                                placeholder="Script-Inhalt… Regieanweisungen in [eckigen Klammern] einfügen, z.B. [Pause 3s] oder [Einspieler starten]"
                                disabled={blockLocked}
                                minHeight={80}
                              />
                              {/* Regieanweisungs-Vorschau */}
                              {block.content && getDirectionCount(block.content) > 0 && (
                                <div className="px-4 py-2 border-t border-surface-border/40 bg-accent-amber/5">
                                  <p className="text-[10px] text-accent-amber font-medium mb-1">Regieanweisungen in diesem Block:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {(block.content.match(/\[[^\]]+\]/g) || []).map((d: string, i: number) => (
                                      <span key={i} className="text-[10px] bg-accent-amber/20 text-accent-amber px-2 py-0.5 rounded-full border border-accent-amber/30">{d}</span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Werbemarker: Mid-Roll */}
              {adBookings.filter(b => b.position === 'mid-roll').length > 0 && (
                <div className="flex items-center gap-3 py-1">
                  <div className="flex-1 h-px bg-accent-orange/30" />
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-accent-orange/15 border border-accent-orange/30">
                    <Megaphone size={11} className="text-accent-orange" />
                    <span className="text-[10px] font-bold text-accent-orange uppercase tracking-wider">Mid-Roll</span>
                    {adBookings.filter(b => b.position === 'mid-roll').map(b => (
                      <span key={b.id} className="text-[10px] text-accent-orange/80 ml-1">{b.sponsor_name}</span>
                    ))}
                  </div>
                  <div className="flex-1 h-px bg-accent-orange/30" />
                </div>
              )}

              {/* Werbemarker: Post-Roll */}
              {adBookings.filter(b => b.position === 'post-roll').length > 0 && (
                <div className="flex items-center gap-3 py-1">
                  <div className="flex-1 h-px bg-accent-orange/30" />
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-accent-orange/15 border border-accent-orange/30">
                    <Megaphone size={11} className="text-accent-orange" />
                    <span className="text-[10px] font-bold text-accent-orange uppercase tracking-wider">Post-Roll</span>
                    {adBookings.filter(b => b.position === 'post-roll').map(b => (
                      <span key={b.id} className="text-[10px] text-accent-orange/80 ml-1">{b.sponsor_name}</span>
                    ))}
                  </div>
                  <div className="flex-1 h-px bg-accent-orange/30" />
                </div>
              )}

              {/* Werbemarker: Folgensponsor (Exklusiv) */}
              {adBookings.filter(b => b.position === 'folgensponsor').length > 0 && (
                <div className="flex items-center gap-3 py-1">
                  <div className="flex-1 h-px bg-yellow-500/40" />
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-yellow-500/15 border border-yellow-500/40">
                    <Star size={11} className="text-yellow-400" />
                    <span className="text-[10px] font-bold text-yellow-400 uppercase tracking-wider">Folgensponsor (Exklusiv)</span>
                    {adBookings.filter(b => b.position === 'folgensponsor').map(b => (
                      <span key={b.id} className="text-[10px] text-yellow-400/80 ml-1">{b.sponsor_name}</span>
                    ))}
                  </div>
                  <div className="flex-1 h-px bg-yellow-500/40" />
                </div>
              )}

            </div>
          )}

          {activeTab === 'meta' && id && (
            <div className="card space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-text-primary">Metadaten · Inline-Editing</h2>
                  <p className="text-xs text-text-muted mt-1">Validierte Änderungen werden nach zwei Sekunden automatisch gespeichert. Strg+Z/Strg+Y wirken feldbezogen.</p>
                </div>
                <span className="badge bg-accent-green/10 text-accent-green">Auto-Save aktiv</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="title" label="Titel *" value={form.title} onChange={value => updateForm('title', value)} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} validate={value => !String(value || '').trim() ? 'Titel darf nicht leer sein.' : String(value).length > 240 ? 'Maximal 240 Zeichen.' : null} />
                <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="number" label="Nummer" value={form.number} onChange={value => updateForm('number', value ?? '')} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} inputKind="number" validate={value => value !== null && Number(value) < 0 ? 'Nummer muss positiv sein.' : null} />
              </div>

              <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="status" label="Status" value={form.status} onChange={value => updateForm('status', value)} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} inputKind="select" options={STATUS_OPTIONS.map(option => ({ value: option.value, label: option.label }))} />
              <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="subtitle" label="Untertitel" value={form.subtitle} onChange={value => updateForm('subtitle', value)} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} placeholder="Optionaler Untertitel" />
              <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="description" label="Beschreibung (Markdown)" value={form.description} onChange={value => updateForm('description', value)} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} inputKind="textarea" rows={7} placeholder="Markdown-Beschreibung der Episode…" />

              <div className="rounded-lg border border-surface-border bg-obsidian-800/40 p-3">
                <div className="mb-3 flex items-center gap-2"><Calendar size={14} className="text-accent-purple" /><span className="text-sm font-medium text-text-primary">Zeitplanung</span></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="plannedDate" label="Vorplanung" value={form.plannedDate} onChange={value => updateForm('plannedDate', value)} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} inputKind="date" />
                  <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="recordingDate" label="Aufnahme" value={form.recordingDate} onChange={value => updateForm('recordingDate', value)} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} inputKind="date" />
                  <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="publishDate" label="Veröffentlichung" value={form.publishDate} onChange={value => updateForm('publishDate', value)} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} inputKind="date" />
                </div>
                {form.plannedDate && <p className={`mt-2 flex items-center gap-1 text-xs ${['aufnahme', 'produktion', 'geplant', 'veroeffentlicht'].includes(form.status) ? 'text-accent-green' : 'text-text-muted'}`}><Info size={11} /> {['aufnahme', 'produktion', 'geplant', 'veroeffentlicht'].includes(form.status) ? 'Vorplanung aktiv; Aufnahme und Veröffentlichung gelten als verbindlich.' : 'Vorplanung wird ab dem Status Aufnahme verbindlich.'}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="hosts" label="Hosts" value={form.hosts} onChange={value => updateForm('hosts', value)} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} placeholder="Name 1, Name 2" toApiValue={value => String(value || '').split(',').map(item => item.trim()).filter(Boolean)} />
                <EditableField disabled={!can('canEditEpisodes')} episodeId={id} field="guests" label="Gäste" value={form.guests} onChange={value => updateForm('guests', value)} onSaved={handleInlineSaved} expectedUpdatedAt={workflowUpdatedAt} placeholder="Gast 1, Gast 2" toApiValue={value => String(value || '').split(',').map(item => item.trim()).filter(Boolean)} />
              </div>
            </div>
          )}

          {activeTab === 'shownotes' && (
            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-text-primary flex items-center gap-2"><StickyNote size={16} /> Show-Notes</h2>
                <span className="text-xs text-text-muted">Werden in der Episodenbeschreibung und im RSS-Feed veröffentlicht</span>
              </div>
              <div className="p-3 bg-accent-blue/5 border border-accent-blue/20 rounded-lg">
                <p className="text-xs text-accent-blue">
                  <strong>Hinweis:</strong> Show-Notes sind der öffentliche Text der Episode (Links, Zeitmarken, Quellen). Die <em>Beschreibung</em> im Metadaten-Tab ist der kurze Teaser.
                </p>
              </div>
              {can('canEditShowNotes') ? (
                <RichTextEditor
                  value={showNotes}
                  onChange={html => { setShowNotes(html); markDirty(); }}
                  minHeight={400}
                  placeholder="Show-Notes: Links, Zeitmarken, Quellen, Erwähnungen...&#10;&#10;Beispiel:&#10;00:00 Intro&#10;05:30 Thema 1&#10;...&#10;&#10;Links:&#10;- https://..."
                />
              ) : (
                <div className="p-4 bg-obsidian-800 rounded-lg border border-surface-border">
                  <p className="text-sm text-text-muted">Keine Berechtigung zum Bearbeiten der Show-Notes.</p>
                  {showNotes && <div className="mt-3 prose-editor text-sm" dangerouslySetInnerHTML={{ __html: showNotes }} />}
                </div>
              )}
            </div>
          )}

          {activeTab === 'production' && (
            <div className="card space-y-4">
              <h2 className="font-semibold text-text-primary">Produktion</h2>
              <RichTextEditor value={productionInfo} disabled={!can('canEditEpisodes')} onChange={html => { setProductionInfo(html); markDirty(); }} minHeight={300} placeholder="Anweisungen für den Cutter..." />
            </div>
          )}

          {activeTab === 'workflow' && (
            <ProductionWorkflowGate
              value={typeof technicalData.productionWorkflow === 'string'
                ? technicalData.productionWorkflow
                : technicalData.productionWorkflow ? JSON.stringify(technicalData.productionWorkflow) : ''}
              disabled={!can('canEditEpisodes')}
              episode={{ id, title: form.title, number: form.number, publishDate: form.publishDate, description: form.description, showNotes }}
              onChange={value => updateTechnical('productionWorkflow', value)}
              onNotify={showSuccess}
            />
          )}

          {activeTab === 'technical' && (
            <div className="card space-y-6">
              <h2 className="font-semibold text-text-primary">Technische Details</h2>
              <div className="rounded-xl border border-accent-purple/25 bg-accent-purple/5 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-end">
                  <div className="flex-1"><label className="label">Wiederkehrendes Technik-Setup</label><select value={selectedTechnicalProfileId} onChange={event => setSelectedTechnicalProfileId(event.target.value)} className="input"><option value="global-standard">Globale Technik-Standards</option>{technicalProfiles.filter(profile => profile.id !== 'global-standard').map(profile => <option key={profile.id} value={profile.id}>{profile.name}</option>)}</select></div>
                  <button type="button" onClick={applyTechnicalProfile} className="btn-primary text-sm">Profil übernehmen</button>
                  <button type="button" onClick={resetTechnicalToGlobalStandard} className="btn-secondary text-sm"><RotateCcw size={14} /> Auf Standard zurücksetzen</button>
                </div>
                <p className="mt-3 text-xs text-text-muted">Der globale Standard beschleunigt gleichbleibende Produktionen. Änderungen in dieser Episode bleiben eine nachvollziehbare Abweichung und überschreiben den Standard nicht.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-text-muted uppercase">Audio-Spezifikationen</h3>
                  {[{k:'sampleRate',l:'Sample Rate'},{k:'bitrate',l:'Bitrate'},{k:'format',l:'Format'},{k:'channels',l:'Kanäle'}].map(({k,l}) => (
                    <div key={k}><label className="label">{l}</label><input type="text" value={technicalData[k] || ''} onChange={e => updateTechnical(k, e.target.value)} className="input" /></div>
                  ))}
                </div>
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-text-muted uppercase">Hardware & Software</h3>
                  {[{k:'microphone',l:'Mikrofon'},{k:'interface',l:'Interface'},{k:'daw',l:'DAW'},{k:'recordingLocation',l:'Aufnahmeort'}].map(({k,l}) => (
                    <div key={k}><label className="label">{l}</label><input type="text" value={technicalData[k] || ''} onChange={e => updateTechnical(k, e.target.value)} className="input" /></div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-text-muted uppercase">Nachbearbeitung</h3>
                  {[{k:'mixedBy',l:'Gemischt von'},{k:'masteredBy',l:'Gemastert von'}].map(({k,l}) => (
                    <div key={k}><label className="label">{l}</label><input type="text" value={technicalData[k] || ''} onChange={e => updateTechnical(k, e.target.value)} className="input" /></div>
                  ))}
                </div>
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-text-muted uppercase">Musik & Lizenzen</h3>
                  {[{k:'musicLicense',l:'Musik-Lizenz'},{k:'introOutroMusic',l:'Intro/Outro Musik'}].map(({k,l}) => (
                    <div key={k}><label className="label">{l}</label><input type="text" value={technicalData[k] || ''} onChange={e => updateTechnical(k, e.target.value)} className="input" /></div>
                  ))}
                </div>
              </div>
              {/* Episodenlänge für Sonderfolgen */}
              <div className="border border-accent-orange/30 rounded-lg p-4 bg-accent-orange/5">
                <h3 className="text-xs font-bold text-accent-orange uppercase mb-3 flex items-center gap-2"><Target size={14} /> Sonderfolge: Alternative Episodenlänge</h3>
                <p className="text-xs text-text-muted mb-3">Für FAQ-Folgen, Kurzfolgen oder Sonderformate kann hier eine abweichende Ziel-Episodenlänge hinterlegt werden. Die Standard-Länge wird in den globalen Einstellungen gesetzt.</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="label">Alternative Ziel-Länge (Minuten)</label>
                    <input
                      type="number"
                      value={altDuration}
                      onChange={e => { setAltDuration(e.target.value); markDirty(); }}
                      className="input"
                      placeholder="z.B. 15 für eine 15-minütige Kurzfolge"
                      min="1"
                      max="600"
                    />
                  </div>
                  {altDuration && (
                    <div className="flex-shrink-0 text-center">
                      <p className="text-xs text-text-muted">Ziel</p>
                      <p className="text-lg font-bold text-accent-orange">{altDuration} min</p>
                      <p className="text-[10px] text-text-muted">({Math.floor(parseInt(altDuration) * 60 / 60)}h {parseInt(altDuration) % 60}m)</p>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="label">Zusätzliche Notizen</label>
                <textarea value={technicalData['additionalNotes'] || ''} onChange={e => updateTechnical('additionalNotes', e.target.value)} className="input" rows={3} placeholder="Weitere technische Hinweise..." />
              </div>
            </div>
          )}

          {activeTab === 'ads' && (
            <div className="space-y-4">

              {id && <SponsoringQuickBook episodeId={id} onBooked={booking => setAdBookings(previous => [...previous, booking])} />}

              {/* ── Sponsor-Status-Übersicht ─────────────────────────── */}
              {/* Konflikt-Warnung entfernt (v2.12.0) */}

              {/* Folgensponsor-Hinweis und Timeline entfernt (v2.12.0) */}

              {/* ── Werbeplatzbuchungen ─────────────────────────────────────── */}
              <div className="card border-purple-700/30 bg-purple-900/5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-semibold text-text-primary flex items-center gap-2">
                      <Megaphone size={16} className="text-accent-purple" /> Werbeplatzbuchungen
                    </h2>
                    <p className="text-xs text-text-muted mt-0.5">Gebuchte Werbeplätze aus Sponsoring, Verträgen und Laufzeiten</p>
                  </div>
                  {can('canEditSponsors') && (
                    <button
                      onClick={() => { setV2BookingForm({ slotId: '', price: '', notes: '' }); setShowV2BookingModal(true); }}
                      className="btn-primary text-xs py-1.5"
                    >
                      <Plus size={14} /> Buchung erstellen
                    </button>
                  )}
                </div>

                {isLoadingV2Bookings ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 size={18} className="animate-spin text-accent-purple" />
                  </div>
                ) : v2Bookings.length === 0 ? (
                  <div className="text-center py-8 px-4 border border-dashed border-purple-700/30 rounded-xl bg-obsidian-900/20">
                    <Megaphone size={28} className="mx-auto mb-2 text-purple-500 opacity-70" />
                    <p className="text-text-primary text-sm font-medium">Noch keine Werbeplatzbuchung</p>
                    <p className="text-text-muted text-xs mt-1 max-w-md mx-auto">Lege einen Werbeplatz für diese Episode an, damit Laufzeit, Preis und Abrechnung direkt der Folge zugeordnet sind.</p>
                    {can('canEditSponsors') && (
                      <button
                        onClick={() => { setV2BookingForm({ slotId: '', price: '', notes: '' }); setShowV2BookingModal(true); }}
                        className="btn-primary text-xs mt-4"
                      >
                        <Plus size={14} /> Werbeplatz buchen
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {v2Bookings.map((b: any) => (
                      <div key={b.id} className="flex items-center justify-between p-3 rounded-xl border border-purple-700/30 bg-purple-900/10">
                        <div>
                          <p className="text-sm font-bold text-text-primary">{b.sponsorName}</p>
                          <p className="text-xs text-text-muted">
                            {b.slotName}
                            {b.bookingDate && (
                              <> · {new Date(b.bookingDate).toLocaleDateString('de-DE')}
                              {b.bookingEndDate && <> – {new Date(b.bookingEndDate).toLocaleDateString('de-DE')}</>}
                              </>
                            )}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                              b.status === 'bestätigt' ? 'bg-green-900/30 text-green-400 border-green-700/40' :
                              b.status === 'ausgestrahlt' ? 'bg-blue-900/30 text-blue-400 border-blue-700/40' :
                              'bg-yellow-900/30 text-yellow-400 border-yellow-700/40'
                            }`}>{b.status}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                              b.invoiceStatus === 'bezahlt' ? 'bg-green-900/30 text-green-400 border-green-700/40' :
                              b.invoiceStatus === 'versendet' ? 'bg-blue-900/30 text-blue-400 border-blue-700/40' :
                              'bg-gray-700/50 text-gray-400 border-gray-600/40'
                            }`}>Rechnung: {b.invoiceStatus}</span>
                            {b.finalPrice > 0 && (
                              <span className="text-[10px] text-accent-green font-medium">{b.finalPrice.toFixed(2)} €</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 ml-3 flex-shrink-0">
                          <a
                            href={sponsorsV2Api.getConfirmationPdfUrl(b.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Buchungsbestätigung als PDF"
                            className="p-1.5 text-text-muted hover:text-accent-purple hover:bg-accent-purple/10 rounded-lg transition-colors"
                          >
                            <FileText size={13} />
                          </a>
                          {can('canEditSponsors') && (
                            <button
                              onClick={async () => {
                                if (!window.confirm('Buchung wirklich löschen?')) return;
                                try {
                                  await sponsorsV2Api.deleteBooking(b.id);
                                  showSuccess('Buchung gelöscht');
                                  loadV2Bookings();
                                } catch (e: any) { showError(e.message); }
                              }}
                              className="p-1.5 text-text-muted hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-colors"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Verfügbare Slots als Vorschläge */}
                {v2SponsorSlots.length > 0 && can('canEditSponsors') && (
                  <div className="mt-4 pt-4 border-t border-purple-700/20">
                    <p className="text-xs font-semibold text-text-muted mb-2">Verfügbare Slots für Schnellbuchung</p>
                    <div className="space-y-1.5">
                      {v2SponsorSlots
                        .filter((s: any) => !v2Bookings.some((b: any) => b.slotId === s.id))
                        .slice(0, 5)
                        .map((slot: any) => (
                          <div key={slot.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-obsidian-800/60 border border-surface-border">
                            <div>
                              <span className="font-medium text-text-primary">{slot.sponsorName}</span>
                              <span className="text-text-muted ml-2">{slot.name}</span>
                              {(slot.price_per_episode || slot.base_price) && (
                                <span className="text-accent-green ml-2">{slot.price_per_episode || slot.base_price} €</span>
                              )}
                            </div>
                            <button
                              onClick={() => {
                                // Slot vorausfüllen und Modal öffnen
                                setV2BookingForm({
                                  slotId: slot.id,
                                  startDate: '',
                                  endDate: '',
                                  price: slot.basePrice || slot.price_per_episode || '',
                                  notes: '',
                                });
                                setShowV2BookingModal(true);
                              }}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-purple-900/40 text-purple-300 border border-purple-700/50 hover:bg-purple-800/60 transition-colors"
                            >
                              + Buchen
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ── Redaktionshub Tab ────────────────────────────────── */}
          {activeTab === 'preview' && (
            <div className="flex-1 overflow-y-auto">
              <PreviewPane episode={episode} />
            </div>
          )}
          {activeTab === 'hub' && (
            <div className="space-y-4">
              {hubSyncState && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent-cyan/30 bg-accent-cyan/10 px-3 py-2 text-xs text-text-secondary">
                  <span className="flex items-center gap-2"><RefreshCw size={13} className={isImportingHub ? 'animate-spin text-accent-cyan' : 'text-accent-cyan'} /> Live-Abgleich: {hubSyncState.scope}{hubSyncState.changedBy ? ` durch ${hubSyncState.changedBy}` : ''}</span>
                  <span className="text-[10px] text-text-muted">{new Date(hubSyncState.at).toLocaleString('de-DE')}</span>
                </div>
              )}
              {/* Ideen-Suche */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-text-primary flex items-center gap-2"><BookOpen size={16} /> Ideen aus dem Redaktionshub</h2>
                  <button onClick={loadHubData} className="btn-ghost text-xs py-1.5" disabled={isLoadingHub}>
                    {isLoadingHub ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />} Aktualisieren
                  </button>
                </div>
                <div className="flex gap-2 mb-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={14} />
                    <input type="text" value={hubSearch} onChange={e => setHubSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && loadHubData()} className="input pl-9 text-sm" placeholder="Ideen suchen..." />
                  </div>
                  <select value={hubStatusFilter} onChange={e => { setHubStatusFilter(e.target.value); }} className="input text-sm w-40">
                    <option value="">Alle Status</option>
                    <option value="idee">Idee</option>
                    <option value="recherche">Recherche</option>
                    <option value="bereit">Bereit</option>
                    <option value="in_produktion">In Produktion</option>
                    <option value="archiviert">Archiviert</option>
                  </select>
                </div>
                {isLoadingHub ? (
                  <div className="flex items-center justify-center py-8"><Loader2 size={20} className="animate-spin text-accent-purple" /></div>
                ) : hubIdeas.length === 0 ? (
                  <p className="text-center py-8 text-text-muted text-sm">Keine Ideen gefunden.</p>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {hubIdeas.map(idea => (
                      <div key={idea.id} className="flex items-start justify-between p-3 bg-obsidian-800 rounded-lg border border-surface-border hover:border-accent-purple/40 transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-text-primary truncate">{idea.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] text-text-muted uppercase">{idea.status}</span>
                            {idea.tags?.length > 0 && <span className="text-[10px] text-accent-purple">{idea.tags.slice(0, 2).join(', ')}</span>}
                            {idea.interviewPartners?.length > 0 && <span className="text-[10px] text-accent-cyan flex items-center gap-1"><UserCheck size={10} /> {idea.interviewPartners.length} Partner</span>}
                          </div>
                          {idea.description && <p className="text-xs text-text-muted mt-1 line-clamp-2">{idea.description}</p>}
                        </div>
                        <div className="flex gap-1 ml-2 flex-shrink-0">
                          <button onClick={() => handleImportIdeaFull(idea)} className="btn-ghost text-xs py-1 px-2" title="Idee übernehmen">
                            <Layers size={12} /> Übernehmen
                          </button>
                          <Link to={`/editorial/ideas/${idea.id}`} target="_blank" className="btn-ghost text-xs py-1 px-2" title="Im Redaktionshub öffnen">
                            <ExternalLink size={12} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Hinweis auf verknüpfte Ideenmappe */}
              {linkedIdeaId && (
                <div className="card bg-accent-purple/10 border border-accent-purple/30 mb-4">
                  <div className="flex items-center gap-2 text-accent-purple">
                    <Lightbulb size={16} />
                    <span className="text-sm font-medium">Diese Episode hat eine verknüpfte Ideenmappe</span>
                  </div>
                  <p className="text-xs text-text-secondary mt-1">Alle Inhalte aus der Ideenmappe sind unten verfügbar und können in die Episode übernommen werden.</p>
                </div>
              )}

              {/* Themenentwurf der verknüpften Ideenmappe */}
              <div className="card">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-semibold text-text-primary flex items-center gap-2"><Lightbulb size={16} /> Themenentwurf</h2>
                    <p className="text-xs text-text-muted mt-1">Vorformulierte Inhalte aus der Themenwerkstatt gezielt in die Episode übernehmen.</p>
                  </div>
                  {linkedIdeaId && (
                    <Link to={`/editorial/ideas/${linkedIdeaId}`} target="_blank" className="btn-ghost text-xs py-1.5 px-2">
                      <ExternalLink size={12} /> Themenwerkstatt öffnen
                    </Link>
                  )}
                </div>
                {!linkedIdeaId ? (
                  <div className="rounded-lg border border-dashed border-surface-border bg-obsidian-800/50 px-4 py-6 text-center">
                    <p className="text-sm text-text-secondary">Noch keine Ideenmappe verknüpft.</p>
                    <p className="text-xs text-text-muted mt-1">Übernimm oben eine Idee. Danach erscheinen deren Themenentwurf und ideenbezogene Textbausteine automatisch.</p>
                  </div>
                ) : isLoadingHub ? (
                  <div className="flex items-center justify-center py-8"><Loader2 size={20} className="animate-spin text-accent-purple" /></div>
                ) : !hubTopicDraft ? (
                  <div className="rounded-lg border border-dashed border-surface-border bg-obsidian-800/50 px-4 py-6 text-center">
                    <p className="text-sm text-text-secondary">Für diese Ideenmappe wurde noch kein Themenentwurf gespeichert.</p>
                    <Link to={`/editorial/ideas/${linkedIdeaId}`} target="_blank" className="inline-flex items-center gap-1 text-xs text-accent-cyan mt-2 hover:underline"><ExternalLink size={11} /> Jetzt in der Themenwerkstatt erstellen</Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {hubTopicDraft.workingTitles.length > 0 && (
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-text-muted mb-2">Arbeitstitel</p>
                        <div className="flex flex-wrap gap-2">
                          {hubTopicDraft.workingTitles.map((title, index) => (
                            <button key={`${title}-${index}`} type="button" onClick={() => { updateForm('title', title); showSuccess('Arbeitstitel als Episodentitel übernommen'); }} className="rounded-lg border border-accent-purple/30 bg-accent-purple/10 px-3 py-2 text-left text-xs text-text-primary hover:border-accent-purple" title="Als Episodentitel übernehmen">
                              <span className="text-accent-purple mr-1">{index + 1}.</span>{title}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="grid gap-2 sm:grid-cols-2">
                      {[
                        { key: 'angle', label: 'Perspektive', value: hubTopicDraft.angle },
                        { key: 'guidingQuestion', label: 'Leitfrage', value: hubTopicDraft.guidingQuestion },
                        { key: 'coreThesis', label: 'Kernaussage', value: hubTopicDraft.coreThesis },
                        { key: 'audienceValue', label: 'Zielgruppennutzen', value: hubTopicDraft.audienceValue },
                      ].filter((item) => item.value).map((item) => (
                        <div key={item.key} className="rounded-lg border border-surface-border bg-obsidian-800 p-3">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-accent-cyan">{item.label}</span>
                            <button type="button" onClick={() => handleUseTopicDraftField(item.key as keyof TopicWorkshopDraft)} className="btn-ghost text-[10px] py-1 px-2">In Notizen</button>
                          </div>
                          <p className="text-xs text-text-secondary whitespace-pre-wrap line-clamp-3">{item.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[{ key: 'teaser', label: 'Teaser → Beschreibung' }, { key: 'episodeDescription', label: 'Beschreibung übernehmen' }, { key: 'showNotes', label: 'Show Notes übernehmen' }, { key: 'body', label: 'Konzept → Script-Block' }, { key: 'callToAction', label: 'CTA → Script-Block' }]
                        .filter((item) => String(hubTopicDraft[item.key as keyof TopicWorkshopDraft] || '').trim())
                        .map((item) => <button key={item.key} type="button" onClick={() => handleUseTopicDraftField(item.key as keyof TopicWorkshopDraft)} className="btn-secondary text-xs py-1.5 px-2"><Plus size={12} /> {item.label}</button>)}
                      {[hubTopicDraft.angle, hubTopicDraft.guidingQuestion, hubTopicDraft.coreThesis, hubTopicDraft.audienceValue].some((value) => value.trim()) && (
                        <button type="button" onClick={handleUseTopicConcept} className="btn-primary text-xs py-1.5 px-2"><Layers size={12} /> Gesamtkonzept in Notizen</button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Textbausteine */}
              <div className="card">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-semibold text-text-primary flex items-center gap-2"><FileEdit size={16} /> Textbausteine</h2>
                    <p className="text-xs text-text-muted mt-1">Globale Bausteine und Inhalte der verknüpften Ideenmappe direkt einfügen.</p>
                  </div>
                  <span className="rounded-full bg-surface-overlay px-2.5 py-1 text-[11px] text-text-muted">{visibleHubTextBlocks.length} verfügbar</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px] mb-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={14} />
                    <input type="text" value={hubTextBlockSearch} onChange={(event) => setHubTextBlockSearch(event.target.value)} className="input pl-9 text-sm" placeholder="Textbausteine suchen …" />
                  </div>
                  <select value={hubTextBlockType} onChange={(event) => setHubTextBlockType(event.target.value as typeof hubTextBlockType)} className="input text-sm">
                    {TEXT_BLOCK_TYPE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
                {isLoadingHub ? (
                  <div className="flex items-center justify-center py-8"><Loader2 size={20} className="animate-spin text-accent-purple" /></div>
                ) : visibleHubTextBlocks.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-surface-border px-4 py-7 text-center">
                    <p className="text-sm text-text-muted">Keine passenden Textbausteine vorhanden.</p>
                    {linkedIdeaId && <Link to={`/editorial/ideas/${linkedIdeaId}`} target="_blank" className="inline-flex items-center gap-1 text-xs text-accent-cyan mt-2 hover:underline"><ExternalLink size={11} /> In der Themenwerkstatt erstellen</Link>}
                  </div>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {visibleHubTextBlocks.map((block) => {
                      const target = getTextBlockTarget(block);
                      return (
                        <article key={block.id} className="rounded-lg border border-surface-border bg-obsidian-800 p-3 hover:border-accent-cyan/40 transition-colors">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <p className="text-sm font-medium text-text-primary">{block.title}</p>
                                <span className="rounded-full bg-accent-blue/10 px-2 py-0.5 text-[10px] text-accent-blue">{TEXT_BLOCK_TYPE_OPTIONS.find((item) => item.value === block.type)?.label || block.type}</span>
                                <span className="text-[10px] text-text-muted">{block.ideaId ? 'Ideenbezogen' : 'Global'}</span>
                                {block.isFavorite && <Star size={11} className="fill-accent-yellow text-accent-yellow" />}
                              </div>
                              <p className="text-xs leading-relaxed text-text-secondary whitespace-pre-wrap line-clamp-4">{block.content}</p>
                              {block.tags?.length > 0 && <p className="text-[10px] text-text-muted mt-2">{block.tags.map((tag) => `#${tag}`).join(' ')}</p>}
                            </div>
                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <button type="button" onClick={() => handleUseTextBlock(block)} className="btn-primary text-xs py-1.5 px-2"><Plus size={12} /> Einfügen</button>
                              <span className="text-[10px] text-text-muted">Ziel: {target === 'description' ? 'Beschreibung' : target === 'showNotes' ? 'Show Notes' : target === 'notes' ? 'Notizen' : 'Script'}</span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Interview-Partner */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <div><h2 className="font-semibold text-text-primary flex items-center gap-2"><UserCheck size={16} /> Interview-Partner</h2>{linkedIdeaId && <p className="text-xs text-text-muted mt-1">Es werden ausschließlich Partner der verknüpften Ideenmappe angezeigt.</p>}</div>
                  <button onClick={() => setShowNewInterviewModal(true)} className="btn-primary text-xs py-1.5"><Plus size={14} /> Neu erstellen</button>
                </div>
                {hubInterviews.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-text-muted text-sm mb-3">{linkedIdeaId ? 'Für die verknüpfte Ideenmappe sind noch keine Interview-Partner hinterlegt.' : 'Keine Interview-Partner vorhanden.'}</p>
                    <button onClick={() => setShowNewInterviewModal(true)} className="btn-primary text-xs"><Plus size={14} /> Ersten Partner erstellen</button>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {hubInterviews.map(partner => (
                      <div key={partner.id} className="flex items-center justify-between p-3 bg-obsidian-800 rounded-lg border border-surface-border hover:border-accent-cyan/40 transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-text-primary">{partner.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {partner.company && <span className="text-[10px] text-text-muted">{partner.company}</span>}
                            {partner.role && <span className="text-[10px] text-accent-cyan">{partner.role}</span>}
                            <span className="text-[10px] text-text-muted">{partner.questionCount || 0} Fragen</span>
                            {partner.approvedCount > 0 && <span className="text-[10px] text-accent-green">{partner.approvedCount} freigegeben</span>}
                            {(partner.questionCount || 0) === 0 && <span className="text-[10px] text-accent-amber">Noch keine Fragen</span>}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => { setSelectedInterview(partner); setShowInterviewModal(true); }} className="btn-ghost text-xs py-1 px-2" title="Details">
                            <Info size={12} />
                          </button>
                          <button onClick={() => handleAddInterviewBlock(partner)} className="btn-primary text-xs py-1 px-2" title="Als Interview-Block einplanen">
                            <Plus size={12} /> Block
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Sidebar / Split-View */}
        {!focusMode && activeTab !== 'preview' && (
        <div className="space-y-4">
          {id && (
            <section className="card p-0 overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedSideMenus(current => ({ ...current, feedback: !current.feedback }))}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-surface-raised transition-colors"
                aria-expanded={Boolean(expandedSideMenus.feedback)}
              >
                <span className="flex items-center gap-2 font-semibold text-text-primary"><MessageCircle size={16} className="text-accent-purple" /> Kommentare & Feedback</span>
                {expandedSideMenus.feedback ? <ChevronUp size={16} className="text-text-muted" /> : <ChevronDown size={16} className="text-text-muted" />}
              </button>
              {expandedSideMenus.feedback && (
                <div className="border-t border-border-subtle p-3">
                  <CommentThread episodeId={id} fieldKey={activeTab === 'meta' ? 'title' : activeTab === 'script' ? 'blocks' : activeTab === 'ads' ? 'sponsors' : 'general'} fieldOptions={[
                    { value: 'general', label: 'Allgemein' },
                    { value: 'title', label: 'Titel' },
                    { value: 'subtitle', label: 'Untertitel' },
                    { value: 'description', label: 'Beschreibung' },
                    { value: 'status', label: 'Status' },
                    { value: 'blocks', label: 'Script & Ablauf' },
                    { value: 'sponsors', label: 'Sponsoring' },
                    { value: 'media', label: 'Medien' },
                  ]} />
                </div>
              )}
            </section>
          )}
          {id && (
            <section className="card p-0 overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedSideMenus(current => ({ ...current, history: !current.history }))}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-surface-raised transition-colors"
                aria-expanded={Boolean(expandedSideMenus.history)}
              >
                <span className="flex items-center gap-2 font-semibold text-text-primary"><History size={16} className="text-accent-blue" /> Versionsverlauf</span>
                {expandedSideMenus.history ? <ChevronUp size={16} className="text-text-muted" /> : <ChevronDown size={16} className="text-text-muted" />}
              </button>
              {expandedSideMenus.history && (
                <div className="border-t border-border-subtle p-3">
                  <ChangeHistory episodeId={id} onRollback={restored => {
                    setEpisode((current: any) => ({ ...current, ...restored }));
                    setForm((current: any) => ({
                      ...current,
                      title: restored.title ?? current.title,
                      subtitle: restored.subtitle ?? current.subtitle,
                      description: restored.description ?? current.description,
                      status: restored.status ?? current.status,
                      publishDate: restored.publishDate ?? current.publishDate,
                      category: restored.category ?? current.category,
                      tags: Array.isArray(restored.tags) ? restored.tags.join(', ') : current.tags,
                      hosts: Array.isArray(restored.hosts) ? restored.hosts.join(', ') : current.hosts,
                      guests: Array.isArray(restored.guests) ? restored.guests.join(', ') : current.guests,
                    }));
                    if (Array.isArray(restored.blocks)) setBlocks(restored.blocks);
                  }} />
                </div>
              )}
            </section>
          )}

          <div className="card">
            <h3 className="font-semibold text-text-primary mb-3">Zusammenfassung</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Blöcke</span>
                <span className="text-text-primary">{blocks.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Dauer</span>
                <span className="text-accent-blue font-medium">{formatTime(totalDuration)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Werbeplätze</span>
                <span className="text-accent-orange">{adBookings.length}</span>
              </div>
            </div>
          </div>
          
          <div className="card bg-accent-purple/5 border-accent-purple/20">
            <h3 className="text-sm font-bold text-accent-purple uppercase mb-2">Checkliste</h3>
            <div className="space-y-2">
              {[
                { label: 'Titel gesetzt', done: !!form.title },
                { label: 'Script fertig', done: blocks.length > 0 && blocks.every((block: any) => block.type === 'interview_questions' ? (block.questions || []).some((question: any) => String(question.question || '').trim()) : !!block.content) },
                ...(interviewBlocks.length > 0 ? [
                  { label: 'Interview-Partner gewählt', done: interviewBlocksMissingPartner === 0, hint: interviewBlocksMissingPartner ? 'Script-Tab' : undefined },
                  { label: 'Interview-Fragen vollständig', done: interviewBlocksWithoutQuestions === 0, hint: interviewBlocksWithoutQuestions ? 'Script-Tab' : undefined },
                  ...(interviewApprovalRequired ? [{ label: 'Interview-Fragen freigegeben', done: interviewApprovalOutstandingCount === 0, hint: interviewApprovalOutstandingCount ? `${interviewApprovalOutstandingCount} offen` : undefined }] : []),
                ] : []),
                { label: 'Show-Notes', done: !!showNotes, hint: 'Show-Notes Tab' },
                { label: 'Beschreibung', done: !!form.description },
                { label: 'Technik-Daten', done: Object.values(technicalData).some(v => v) },
                { label: 'Veröffentlichungsdatum', done: !!form.publishDate },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  {item.done ? <CheckCircle size={14} className="text-accent-green" /> : <Circle size={14} className="text-text-muted" />}
                  <span className={item.done ? 'text-text-primary' : 'text-text-muted'}>{item.label}</span>
                  {!item.done && (item as any).hint && <span className="text-[10px] text-text-muted ml-auto opacity-60">{(item as any).hint}</span>}
                </div>
              ))}
            </div>
          </div>
          {/* Sonderfolge-Hinweis */}
          {altDuration && (
            <div className="card border-accent-orange/30 bg-accent-orange/5">
              <div className="flex items-center gap-2">
                <Target size={14} className="text-accent-orange" />
                <div>
                  <p className="text-xs font-medium text-accent-orange">Sonderfolge</p>
                  <p className="text-[10px] text-text-muted">Ziel-Länge: {altDuration} min</p>
                </div>
              </div>
            </div>
          )}

          {/* ── Episoden-Freigabe Widget ──────────────────────── */}
          {(() => {
            const approvalStatus = episode?.approvalStatus || 'ausstehend';
            const statusConfig: Record<string, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
              'ausstehend': { label: 'Ausstehend', color: 'text-text-muted', bg: 'bg-surface-overlay', border: 'border-surface-border', icon: <Circle size={14} className="text-text-muted" /> },
              'angefragt':  { label: 'Freigabe angefragt', color: 'text-accent-orange', bg: 'bg-accent-orange/10', border: 'border-accent-orange/30', icon: <Clock size={14} className="text-accent-orange" /> },
              'freigegeben': { label: 'Freigegeben', color: 'text-accent-green', bg: 'bg-accent-green/10', border: 'border-accent-green/30', icon: <CheckCircle size={14} className="text-accent-green" /> },
              'abgelehnt':  { label: 'Zur Überarbeitung', color: 'text-accent-red', bg: 'bg-accent-red/10', border: 'border-accent-red/30', icon: <X size={14} className="text-accent-red" /> },
            };
            const cfg = statusConfig[approvalStatus] || statusConfig['ausstehend'];
            return (
              <div className={`card ${cfg.border} ${cfg.bg}`}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className={`text-sm font-bold uppercase tracking-wide ${cfg.color}`}>Freigabe</h3>
                  {cfg.icon}
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
                    {cfg.label}
                  </span>
                </div>

                {interviewBlocks.length > 0 && (
                  <div className={`mb-3 p-2.5 rounded-lg border ${episodeApprovalBlockedByInterview ? 'bg-accent-orange/10 border-accent-orange/30' : 'bg-accent-green/5 border-accent-green/20'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-xs font-semibold ${episodeApprovalBlockedByInterview ? 'text-accent-orange' : 'text-accent-green'}`}>Interview-Check</p>
                      <button type="button" onClick={() => setActiveTab('script')} className="text-[10px] text-accent-purple hover:underline">Im Script öffnen</button>
                    </div>
                    <p className="text-[11px] text-text-muted mt-1">{interviewBlocks.length} Block{interviewBlocks.length === 1 ? '' : 's'}, {interviewQuestionCount} Frage{interviewQuestionCount === 1 ? '' : 'n'}</p>
                    {interviewBlocksMissingPartner > 0 && <p className="text-[11px] text-accent-orange mt-1">{interviewBlocksMissingPartner} Block{interviewBlocksMissingPartner === 1 ? '' : 's'} ohne Interview-Partner</p>}
                    {interviewBlocksWithoutQuestions > 0 && <p className="text-[11px] text-accent-orange mt-1">{interviewBlocksWithoutQuestions} Block{interviewBlocksWithoutQuestions === 1 ? '' : 's'} ohne eingegebene Frage</p>}
                    {interviewApprovalRequired && interviewApprovalOutstandingCount > 0 && <p className="text-[11px] text-accent-orange mt-1">{interviewApprovalOutstandingCount} Frage{interviewApprovalOutstandingCount === 1 ? '' : 'n'} muss bzw. müssen noch gespeichert, angefordert oder freigegeben werden.</p>}
                    {!episodeApprovalBlockedByInterview && <p className="text-[11px] text-accent-green mt-1">Interview-Bereich bereit für die Episodenfreigabe.</p>}
                  </div>
                )}

                {/* Freigabe-Notiz anzeigen */}
                {episode?.approvalNotes && (
                  <div className="mb-3 p-2 bg-obsidian-900 rounded-lg border border-surface-border">
                    <p className="text-[10px] text-text-muted mb-0.5">Notiz:</p>
                    <p className="text-xs text-text-primary">{episode.approvalNotes}</p>
                  </div>
                )}

                {/* Angefragt-Info */}
                {approvalStatus === 'angefragt' && episode?.approvalRequestedAt && (
                  <p className="text-[10px] text-text-muted mb-3">
                    Angefragt: {new Date(episode.approvalRequestedAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}

                {/* Freigegeben-Info */}
                {approvalStatus === 'freigegeben' && episode?.approvedAt && (
                  <p className="text-[10px] text-text-muted mb-3">
                    Freigegeben: {new Date(episode.approvedAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}

                {/* Aktions-Buttons */}
                <div className="space-y-2">
                  {/* Freigabe anfordern (Redakteur/Moderator) */}
                  {workflowEnabled && can('canRequestApproval') && approvalStatus === 'ausstehend' && (
                    <button
                      disabled={episodeApprovalBlockedByInterview}
                      title={episodeApprovalBlockedByInterview ? 'Bitte zuerst den Interview-Check im Script abschließen' : undefined}
                      onClick={() => { setApprovalAction('request'); setApprovalNotes(''); setShowApprovalModal(true); }}
                      className={`w-full btn-secondary text-xs py-1.5 flex items-center justify-center gap-1.5 border-accent-orange/40 text-accent-orange hover:bg-accent-orange/10 ${episodeApprovalBlockedByInterview ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <UserCheck size={13} /> Freigabe anfordern
                    </button>
                  )}

                  {/* Freigabe erteilen (Admin/Moderator mit Berechtigung) */}
                  {can('canApproveEpisodes') && (approvalStatus === 'angefragt' || approvalStatus === 'ausstehend') && (
                    <button
                      disabled={episodeApprovalBlockedByInterview}
                      title={episodeApprovalBlockedByInterview ? 'Bitte zuerst den Interview-Check im Script abschließen' : undefined}
                      onClick={() => { setApprovalAction('approve'); setApprovalNotes(''); setShowApprovalModal(true); }}
                      className={`w-full btn-primary text-xs py-1.5 flex items-center justify-center gap-1.5 bg-accent-green hover:bg-accent-green/80 border-accent-green ${episodeApprovalBlockedByInterview ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <CheckCircle size={13} /> Episode freigeben
                    </button>
                  )}

                  {/* Ablehnen (Admin/Moderator mit Berechtigung) */}
                  {can('canApproveEpisodes') && approvalStatus === 'angefragt' && (
                    <button
                      onClick={() => { setApprovalAction('reject'); setApprovalNotes(''); setShowApprovalModal(true); }}
                      className="w-full btn-secondary text-xs py-1.5 flex items-center justify-center gap-1.5 border-accent-red/40 text-accent-red hover:bg-accent-red/10"
                    >
                      <X size={13} /> Zur Überarbeitung
                    </button>
                  )}

                  {/* Freigabe zurücksetzen (Admin oder wer bearbeiten darf) */}
                  {(can('canApproveEpisodes') || can('canEditEpisodes')) && (approvalStatus === 'freigegeben' || approvalStatus === 'abgelehnt') && (
                    <button
                      onClick={handleResetApproval}
                      className="w-full btn-ghost text-xs py-1.5 flex items-center justify-center gap-1.5 text-text-muted hover:text-text-primary"
                    >
                      <RotateCcw size={12} /> Freigabe zurücksetzen
                    </button>
                  )}

                  {/* Workflow deaktiviert – Hinweis */}
                  {!workflowEnabled && (
                    <p className="text-[10px] text-text-muted text-center">
                      Freigabe-Workflow ist in den Einstellungen deaktiviert.
                    </p>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
        )}
      </div>

      {/* Media Picker Modal */}
      <Modal isOpen={showMediaModal} onClose={() => setShowMediaModal(false)} title="Media Library" size="lg">
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
            <input 
              type="text" 
              value={mediaSearch} 
              onChange={e => setMediaSearch(e.target.value)} 
              className="input pl-10" 
              placeholder="Audio-Dateien suchen..." 
            />
          </div>
          <div className="max-h-[400px] overflow-y-auto space-y-2">
            {mediaList.map(asset => (
              <button 
                key={asset.id} 
                onClick={() => selectMedia(asset)}
                className="w-full flex items-center justify-between p-3 bg-obsidian-800 hover:bg-obsidian-700 rounded-lg border border-surface-border transition-colors text-left"
              >
                <div>
                  <p className="text-sm font-medium text-text-primary">{asset.name}</p>
                  <p className="text-[10px] text-text-muted uppercase">
                    {asset.type}
                    {asset.filesize ? ` · ${(asset.filesize / 1024 / 1024).toFixed(2)} MB` : ''}
                    {asset.duration ? ` · ${Math.floor(asset.duration / 60)}:${String(Math.round(asset.duration % 60)).padStart(2, '0')} min` : ''}
                  </p>
                </div>
                <Plus size={16} className="text-accent-purple" />
              </button>
            ))}
            {mediaList.length === 0 && <p className="text-center py-8 text-text-muted">Keine Dateien gefunden.</p>}
          </div>
        </div>
      </Modal>

      {/* Ad Booking Modal */}
      <Modal isOpen={showAdBookingModal} onClose={() => setShowAdBookingModal(false)} title="Werbung buchen">
        <div className="space-y-4">

          {/* Modus-Auswahl */}
          <div className="flex gap-2 p-1 bg-obsidian-900 rounded-lg">
            <button
              onClick={() => setAdBookingMode('slot')}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                adBookingMode === 'slot' ? 'bg-accent-orange text-white' : 'text-text-muted hover:text-text-primary'
              }`}
            >Gebuchter Werbeplatz</button>
            <button
              onClick={() => setAdBookingMode('special')}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                adBookingMode === 'special' ? 'bg-accent-purple text-white' : 'text-text-muted hover:text-text-primary'
              }`}
            >Sonderbuchung</button>
          </div>

          {/* Positions-Auswahl (beide Modi) */}
          <div>
            <label className="label">Position im Script</label>
            <div className="grid grid-cols-3 gap-2">
              {[{v:'pre-roll',l:'Pre-Roll',desc:'Vor dem Intro'},{v:'mid-roll',l:'Mid-Roll',desc:'In der Mitte'},{v:'post-roll',l:'Post-Roll',desc:'Nach dem Outro'}].map(pos => (
                <button
                  key={pos.v}
                  onClick={() => {
                    setAdBookingForm((f: any) => ({...f, position: pos.v}));
                    setSpecialBookingForm((f: any) => ({...f, position: pos.v}));
                  }}
                  className={`p-2 rounded-lg border text-center transition-all ${
                    (adBookingMode === 'slot' ? adBookingForm.position : specialBookingForm.position) === pos.v
                      ? 'border-accent-orange bg-accent-orange/20 text-accent-orange'
                      : 'border-surface-border bg-obsidian-800 text-text-muted hover:border-accent-orange/50'
                  }`}
                >
                  <p className="text-xs font-bold">{pos.l}</p>
                  <p className="text-[10px] opacity-70">{pos.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Zeitposition */}
          <div>
            <label className="label flex items-center gap-1"><Timer size={12} /> Zeitposition in der Folge (optional)</label>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="z.B. 5:30 oder 330 (Sekunden)"
                  value={adBookingMode === 'slot' ? adBookingForm.timePosition : specialBookingForm.timePosition}
                  onChange={e => {
                    const val = e.target.value;
                    if (adBookingMode === 'slot') setAdBookingForm((f: any) => ({...f, timePosition: val}));
                    else setSpecialBookingForm((f: any) => ({...f, timePosition: val}));
                  }}
                  className="input text-sm"
                />
              </div>
              {totalDuration > 0 && (
                <span className="text-[10px] text-text-muted whitespace-nowrap">Folge: {formatTime(totalDuration)}</span>
              )}
            </div>
            <p className="text-[10px] text-text-muted mt-1">Format: MM:SS (z.B. 5:30) oder Sekunden (z.B. 330). Wird in der Timeline-Ansicht visualisiert.</p>
          </div>

          {/* MODUS: Gebuchter Werbeplatz */}
          {adBookingMode === 'slot' && (
            <div className="space-y-2">
              <label className="label">Verfügbare Werbeplätze ({availableSlots.length})</label>
              {availableSlots.length === 0 ? (
                <div className="text-center py-6 bg-obsidian-900 rounded-lg border border-surface-border">
                  <p className="text-text-muted text-xs mb-2">Keine passenden Werbeplätze verfügbar.</p>
                  <p className="text-text-muted text-[10px]">Tipp: Prüfe ob der Sponsor eine aktive Vertragslaufzeit hat, die das Episodendatum abdeckt. Oder nutze eine Sonderbuchung.</p>
                </div>
              ) : (
                availableSlots.map(slot => (
                  <button
                    key={slot.id}
                    className="w-full p-3 bg-obsidian-800 hover:bg-obsidian-700 rounded-lg border border-surface-border text-left transition-colors"
                    onClick={async () => {
                      try {
                        // Parse timePosition: MM:SS or seconds
                        let timePosSeconds: number | null = null;
                        const tp = adBookingForm.timePosition?.trim();
                        if (tp) {
                          if (tp.includes(':')) {
                            const [mm, ss] = tp.split(':').map(Number);
                            timePosSeconds = (mm || 0) * 60 + (ss || 0);
                          } else {
                            timePosSeconds = parseInt(tp) || null;
                          }
                        }
                        await sponsorsApi.createEpisodeBooking({
                          episodeId: id,
                          adSlotId: slot.id,
                          sponsorId: slot.sponsor_id,
                          adCategoryId: slot.category_id,
                          position: adBookingForm.position || slot.default_position || 'mid-roll',
                          timePosition: timePosSeconds
                        });
                        showSuccess(`${slot.sponsor_name} als ${adBookingForm.position || 'mid-roll'} gebucht`);
                        setShowAdBookingModal(false);
                        setAdBookingForm({ adSlotId: '', sponsorId: '', position: 'mid-roll', scriptText: '', presentationText: '', duration: '', confirmed: false, timePosition: '' });
                        loadAdBookings();
                      } catch (err: any) { showError(err.message); }
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">{slot.sponsor_name}</p>
                        <p className="text-xs text-text-muted">{slot.name} · {slot.category_name || '—'}</p>
                        {(slot.price_per_episode || slot.base_price) && (
                          <p className="text-xs text-accent-green mt-0.5">{slot.price_per_episode || slot.base_price} €</p>
                        )}
                      </div>
                      <span className="text-[10px] px-2 py-1 rounded-full bg-accent-orange/20 text-accent-orange border border-accent-orange/30">
                        {adBookingForm.position || slot.default_position || 'mid-roll'}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {/* MODUS: Sonderbuchung */}
          {adBookingMode === 'special' && (
            <div className="space-y-3">
              <div className="p-3 bg-accent-purple/10 border border-accent-purple/30 rounded-lg">
                <p className="text-xs text-accent-purple font-medium">Sonderbuchung</p>
                <p className="text-[10px] text-text-muted mt-1">Eine Sonderbuchung erstellt direkt eine Buchung ohne vorherigen Werbeplatz – z.B. für spontane Kooperationen.</p>
              </div>

              <div>
                <label className="label">Sponsor *</label>
                <select
                  value={specialBookingForm.sponsorId}
                  onChange={e => setSpecialBookingForm((f: any) => ({...f, sponsorId: e.target.value}))}
                  className="select w-full"
                >
                  <option value="">Sponsor auswählen...</option>
                  {allSponsors.map((sp: any) => (
                    <option key={sp.id} value={sp.id}>{sp.name}{sp.company ? ` (${sp.company})` : ''}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Werbekategorie</label>
                <select
                  value={specialBookingForm.adCategoryId}
                  onChange={e => setSpecialBookingForm((f: any) => ({...f, adCategoryId: e.target.value}))}
                  className="select w-full"
                >
                  <option value="">Keine Kategorie</option>
                  {adCategories.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.name}{cat.price_per_episode ? ` – ${cat.price_per_episode} €` : ''}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Interne Notiz</label>
                <input
                  type="text"
                  value={specialBookingForm.note}
                  onChange={e => setSpecialBookingForm((f: any) => ({...f, note: e.target.value}))}
                  placeholder="z.B. Spontane Kooperation, Tauschgeschäft..."
                  className="input w-full"
                />
              </div>

              <button
                disabled={!specialBookingForm.sponsorId}
                onClick={async () => {
                  if (!specialBookingForm.sponsorId) return;
                  try {
                    // Parse timePosition: MM:SS or seconds
                    let timePosSecondsSp: number | null = null;
                    const tpSp = specialBookingForm.timePosition?.trim();
                    if (tpSp) {
                      if (tpSp.includes(':')) {
                        const [mm, ss] = tpSp.split(':').map(Number);
                        timePosSecondsSp = (mm || 0) * 60 + (ss || 0);
                      } else {
                        timePosSecondsSp = parseInt(tpSp) || null;
                      }
                    }
                    await sponsorsApi.createSpecialBooking({
                      episodeId: id,
                      sponsorId: specialBookingForm.sponsorId,
                      adCategoryId: specialBookingForm.adCategoryId || null,
                      position: specialBookingForm.position,
                      note: specialBookingForm.note,
                      timePosition: timePosSecondsSp,
                    });
                    showSuccess('Sonderbuchung erstellt');
                    setShowAdBookingModal(false);
                    setSpecialBookingForm({ sponsorId: '', adCategoryId: '', position: 'mid-roll', scriptText: '', note: '', timePosition: '' });
                    loadAdBookings();
                  } catch (err: any) { showError(err.message); }
                }}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Sonderbuchung erstellen
              </button>
            </div>
          )}
        </div>
      </Modal>

      {/* Idee übernehmen Modal */}
      {showIdeaImportModal && selectedHubIdea && (
        <IdeaImportModal
          idea={selectedHubIdea}
          onClose={() => setShowIdeaImportModal(false)}
          onApply={handleApplyIdeaToEpisode}
        />
      )}

      {/* Interview-Partner Detail Modal */}
      <Modal isOpen={showInterviewModal} onClose={() => setShowInterviewModal(false)} title={selectedInterview?.name || 'Interview-Partner'} size="lg">
        {selectedInterview && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {selectedInterview.company && <div><p className="text-xs text-text-muted">Unternehmen</p><p className="text-sm text-text-primary">{selectedInterview.company}</p></div>}
              {selectedInterview.role && <div><p className="text-xs text-text-muted">Rolle</p><p className="text-sm text-text-primary">{selectedInterview.role}</p></div>}
              {selectedInterview.email && <div><p className="text-xs text-text-muted">E-Mail</p><p className="text-sm text-text-primary">{selectedInterview.email}</p></div>}
            </div>
            {selectedInterview.guestIntro && <div><p className="text-xs text-text-muted mb-1">Gäste-Intro</p><p className="text-sm text-text-primary bg-obsidian-800 p-3 rounded-lg">{selectedInterview.guestIntro}</p></div>}
            {selectedInterview.bio && <div><p className="text-xs text-text-muted mb-1">Bio</p><p className="text-sm text-text-primary bg-obsidian-800 p-3 rounded-lg">{selectedInterview.bio}</p></div>}
            {(selectedInterview.allQuestions?.length > 0) && (
              <div>
                <p className="text-xs text-text-muted mb-2">Fragen ({selectedInterview.allQuestions.length})</p>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {selectedInterview.allQuestions.map((q: any, i: number) => (
                    <div key={q.id || i} className="flex items-start gap-2 p-2 bg-obsidian-800 rounded">
                      {q.approved ? <CheckCircle size={12} className="text-accent-green mt-0.5 flex-shrink-0" /> : <Circle size={12} className="text-text-muted mt-0.5 flex-shrink-0" />}
                      <p className="text-xs text-text-primary">{q.question}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <button onClick={() => { handleAddInterviewBlock(selectedInterview); setShowInterviewModal(false); }} className="btn-primary w-full">
              <Plus size={14} /> Als Interview-Block einplanen
            </button>
          </div>
        )}
      </Modal>

      {/* ── Freigabe-Modal ─────────────────────────────────────────── */}
      <Modal
        isOpen={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
        title={
          approvalAction === 'request' ? 'Freigabe anfordern'
          : approvalAction === 'approve' ? 'Episode freigeben'
          : 'Zur Überarbeitung senden'
        }
      >
        <div className="space-y-4">
          {/* Status-Icon */}
          <div className={`flex items-center gap-3 p-3 rounded-xl border ${
            approvalAction === 'approve' ? 'bg-accent-green/10 border-accent-green/30'
            : approvalAction === 'reject' ? 'bg-accent-red/10 border-accent-red/30'
            : 'bg-accent-orange/10 border-accent-orange/30'
          }`}>
            {approvalAction === 'approve'
              ? <CheckCircle size={20} className="text-accent-green flex-shrink-0" />
              : approvalAction === 'reject'
              ? <X size={20} className="text-accent-red flex-shrink-0" />
              : <UserCheck size={20} className="text-accent-orange flex-shrink-0" />
            }
            <div>
              <p className={`text-sm font-semibold ${
                approvalAction === 'approve' ? 'text-accent-green'
                : approvalAction === 'reject' ? 'text-accent-red'
                : 'text-accent-orange'
              }`}>
                {approvalAction === 'request' ? 'Freigabe anfordern'
                 : approvalAction === 'approve' ? 'Episode freigeben'
                 : 'Zur Überarbeitung senden'}
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                {approvalAction === 'request'
                  ? 'Die Episode wird zur Prüfung eingereicht. Berechtigte Nutzer werden benachrichtigt.'
                  : approvalAction === 'approve'
                  ? 'Die Episode wird als freigegeben markiert und kann veröffentlicht werden.'
                  : 'Die Episode wird zur Überarbeitung zurückgegeben.'}
              </p>
            </div>
          </div>

          {/* Episode-Info */}
          <div className="p-3 bg-obsidian-800 rounded-xl border border-surface-border">
            <p className="text-xs text-text-muted mb-1">Episode</p>
            <p className="text-sm font-semibold text-text-primary">{form.title || 'Unbenannte Episode'}</p>
            {form.number && <p className="text-xs text-text-muted">#{form.number}</p>}
          </div>

          {/* Notiz */}
          <div>
            <label className="label">
              {approvalAction === 'reject' ? 'Begründung / Hinweise für die Überarbeitung' : 'Optionale Notiz'}
              {approvalAction === 'reject' && <span className="text-accent-red ml-1">*</span>}
            </label>
            <textarea
              value={approvalNotes}
              onChange={e => setApprovalNotes(e.target.value)}
              className="textarea"
              rows={3}
              placeholder={
                approvalAction === 'request' ? 'Optionale Notiz für den Prüfer...'
                : approvalAction === 'approve' ? 'Optionale Freigabe-Notiz...'
                : 'Was muss überarbeitet werden?'
              }
            />
          </div>

          {/* Aktions-Buttons */}
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowApprovalModal(false)} className="btn-ghost flex-1">Abbrechen</button>
            <button
              onClick={handleApprovalAction}
              disabled={approvalAction === 'reject' && !approvalNotes.trim()}
              className={`flex-1 btn-primary disabled:opacity-50 flex items-center justify-center gap-2 ${
                approvalAction === 'approve' ? 'bg-accent-green hover:bg-accent-green/80 border-accent-green'
                : approvalAction === 'reject' ? 'bg-accent-red hover:bg-accent-red/80 border-accent-red'
                : ''
              }`}
            >
              {approvalAction === 'approve' ? <><CheckCircle size={15} /> Freigeben</>
               : approvalAction === 'reject' ? <><X size={15} /> Zur Überarbeitung</>
               : <><UserCheck size={15} /> Freigabe anfordern</>}
            </button>
          </div>
        </div>
      </Modal>

      {/* Werbeplatzbuchung */}
      <Modal isOpen={showV2BookingModal} onClose={() => setShowV2BookingModal(false)} title="Werbeplatz buchen">
        <div className="space-y-4">
          <div className="p-3 bg-purple-900/20 border border-purple-700/40 rounded-lg">
            <p className="text-xs text-purple-400 font-medium">Werbeplatzbuchung im Sponsoring-System</p>
            <p className="text-[10px] text-text-muted mt-1">Wähle Sponsor und Werbekategorie. Die Buchung gilt für eine Laufzeit (Von – Bis).</p>
          </div>

          {/* Sponsor auswählen */}
          <div>
            <label className="label">Sponsor *</label>
            <select
              value={v2BookingForm.sponsorId || ''}
              onChange={e => setV2BookingForm((f: any) => ({ ...f, sponsorId: e.target.value, slotId: '' }))}
              className="select w-full"
            >
              <option value="">— Sponsor auswählen —</option>
              {allSponsors.map((sp: any) => (
                <option key={sp.id} value={sp.id}>{sp.name}{sp.company ? ` (${sp.company})` : ''}</option>
              ))}
            </select>
          </div>

          {/* Werbekategorie auswählen */}
          <div>
            <label className="label">Werbekategorie *</label>
            <select
              value={v2BookingForm.slotId}
              onChange={e => {
                const cat = v2SponsorSlots.find((s: any) => s.id === e.target.value);
                setV2BookingForm((f: any) => ({
                  ...f,
                  slotId: e.target.value,
                  price: cat?.pricePerEpisode || cat?.basePrice || f.price || '',
                }));
              }}
              className="select w-full"
            >
              <option value="">— Werbekategorie auswählen —</option>
              {v2SponsorSlots.map((s: any) => (
                <option key={s.id} value={s.id}>
                  {s.name}{s.position ? ` · ${s.position}` : ''}{s.pricePerEpisode ? ` – ${s.pricePerEpisode} €/Folge` : s.basePrice ? ` – ${s.basePrice} €` : ''}
                </option>
              ))}
            </select>
            {v2BookingForm.slotId && (() => {
              const cat = v2SponsorSlots.find((s: any) => s.id === v2BookingForm.slotId);
              if (!cat) return null;
              return (
                <div className="mt-1.5 flex flex-wrap gap-2 text-[10px]">
                  {cat.position && <span className="px-1.5 py-0.5 rounded bg-purple-900/30 text-purple-400">{cat.position}</span>}
                  {cat.duration && <span className="px-1.5 py-0.5 rounded bg-obsidian-700 text-text-muted">{cat.duration}s</span>}
                  {cat.isExclusive && <span className="px-1.5 py-0.5 rounded bg-yellow-900/30 text-yellow-400">Exklusiv</span>}
                  {cat.pricePerEpisode && <span className="px-1.5 py-0.5 rounded bg-green-900/30 text-green-400">{cat.pricePerEpisode} €/Folge</span>}
                  {cat.pricePer1000 && <span className="px-1.5 py-0.5 rounded bg-blue-900/30 text-blue-400">{cat.pricePer1000} €/1000 Hörer</span>}
                </div>
              );
            })()}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Laufzeit Von *</label>
              <input
                type="date"
                value={v2BookingForm.startDate}
                onChange={e => setV2BookingForm((f: any) => ({...f, startDate: e.target.value}))}
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Laufzeit Bis *</label>
              <input
                type="date"
                value={v2BookingForm.endDate}
                onChange={e => setV2BookingForm((f: any) => ({...f, endDate: e.target.value}))}
                className="input w-full"
              />
            </div>
          </div>
          {v2BookingForm.startDate && v2BookingForm.endDate && v2BookingForm.startDate <= v2BookingForm.endDate && (
            <div className="text-xs text-purple-300 bg-purple-900/20 rounded-lg px-3 py-2">
              Laufzeit: {Math.ceil((new Date(v2BookingForm.endDate).getTime() - new Date(v2BookingForm.startDate).getTime()) / (1000*60*60*24) + 1)} Tage
            </div>
          )}
          <div>
            <label className="label">Preis (€)</label>
            <input
              type="number"
              step="0.01"
              value={v2BookingForm.price}
              onChange={e => setV2BookingForm((f: any) => ({...f, price: e.target.value}))}
              placeholder="z.B. 250.00"
              className="input w-full"
            />
          </div>
          <div>
            <label className="label">Notizen</label>
            <textarea
              value={v2BookingForm.notes}
              onChange={e => setV2BookingForm((f: any) => ({...f, notes: e.target.value}))}
              placeholder="Interne Notizen zur Buchung..."
              className="input w-full"
              rows={2}
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => setShowV2BookingModal(false)} className="btn-ghost flex-1">Abbrechen</button>
            <button
              disabled={!v2BookingForm.sponsorId || !v2BookingForm.slotId || !v2BookingForm.startDate || !v2BookingForm.endDate}
              onClick={async () => {
                if (!v2BookingForm.sponsorId || !v2BookingForm.slotId || !v2BookingForm.startDate || !v2BookingForm.endDate) return;
                try {
                  await sponsorsV2Api.createBooking(v2BookingForm.sponsorId, {
                    slotId: v2BookingForm.slotId,
                    episodeId: id,
                    bookingDate: v2BookingForm.startDate,
                    bookingEndDate: v2BookingForm.endDate,
                    price: parseFloat(v2BookingForm.price) || 0,
                    notes: v2BookingForm.notes,
                  });
                  showSuccess('Buchung erstellt');
                  setShowV2BookingModal(false);
                  setV2BookingForm({ sponsorId: '', slotId: '', startDate: '', endDate: '', price: '', notes: '' });
                  loadV2Bookings();
                } catch (e: any) { showError(e.message); }
              }}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              Buchung erstellen
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showPdfOptions} onClose={() => setShowPdfOptions(false)} title="Episoden-Skript als PDF exportieren">
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">Wähle ein Layout und passe den Export bei Bedarf an. Ungespeicherte Änderungen werden vor dem Export gespeichert; bei einem Speicherfehler wird kein veraltetes PDF erzeugt.</p>
          <div><label htmlFor="pdf-document-title" className="label">Dokumententitel (optional)</label><input id="pdf-document-title" value={pdfDocTitle} onChange={event => setPdfDocTitle(event.target.value)} placeholder="Episoden-Skript" className="input" /></div>
          <div><label htmlFor="pdf-file-name" className="label">Dateiname (optional)</label><input id="pdf-file-name" value={pdfFileName} onChange={event => setPdfFileName(event.target.value)} placeholder={`episode-${episode?.number || id}.pdf`} className="input" /></div>
          <div><span className="label">PDF-Layout</span><PdfLayoutPicker exportType="episode" value={pdfLayoutId} onChange={setPdfLayoutId} /></div>
          <label className="flex items-center gap-2 text-sm text-text-secondary"><input type="checkbox" checked={useClassicLayout} onChange={event => setUseClassicLayout(event.target.checked)} /> Klassisches Abschnitts-Layout</label>
          <label className="flex items-center gap-2 text-sm text-text-secondary"><input type="checkbox" checked={addNotesPage} onChange={event => setAddNotesPage(event.target.checked)} /> Leere Notizseite anfügen</label>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setShowPdfOptions(false)} className="btn-secondary">Schließen</button><button type="button" onClick={handleExportPdf} disabled={isExporting || isSaving} className="btn-primary">{isExporting || isSaving ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} PDF herunterladen</button></div>
        </div>
      </Modal>

      {/* Vorlage speichern Modal */}
      <Modal isOpen={showTemplateSaveModal} onClose={() => setShowTemplateSaveModal(false)} title="Vorlage speichern">
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">Aktuelle Blöcke ({blocks.length}) als wiederverwendbare Vorlage speichern.</p>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Name der Vorlage *</label>
            <input
              className="w-full px-3 py-2 bg-obsidian-800 border border-surface-border text-text-primary rounded-lg focus:outline-none"
              value={templateName}
              onChange={e => setTemplateName(e.target.value)}
              placeholder="z.B. Standard-Interview, Soloepisode, News-Format"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Beschreibung (optional)</label>
            <textarea
              className="w-full px-3 py-2 bg-obsidian-800 border border-surface-border text-text-primary rounded-lg focus:outline-none"
              rows={2}
              value={templateDescription}
              onChange={e => setTemplateDescription(e.target.value)}
              placeholder="Kurze Beschreibung für was diese Vorlage geeignet ist..."
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => setShowTemplateSaveModal(false)} className="btn-ghost flex-1">Abbrechen</button>
            <button
              onClick={handleSaveTemplate}
              disabled={!templateName.trim() || isSavingTemplate}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              {isSavingTemplate ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Speichern
            </button>
          </div>
        </div>
      </Modal>

      {/* Vorlage laden Modal */}
      <Modal isOpen={showTemplateLoadModal} onClose={() => setShowTemplateLoadModal(false)} title="Vorlage laden">
        <div className="space-y-3">
          <p className="text-sm text-text-secondary">Vorlage auswählen – aktuelle Blöcke werden ersetzt.</p>
          {isLoadingTemplates ? (
            <div className="flex items-center justify-center py-8"><Loader2 size={24} className="animate-spin text-accent-purple" /></div>
          ) : templates.length === 0 ? (
            <div className="text-center py-8 text-text-muted">
              <FolderOpen size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">Noch keine Vorlagen gespeichert.</p>
              <p className="text-xs mt-1">Erstelle eine Vorlage über "Vorlage speichern".</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {templates.map(t => (
                <div key={t.id} className="flex items-start justify-between p-3 bg-obsidian-800 border border-surface-border rounded-lg hover:border-accent-purple/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-text-primary text-sm">{t.name}</p>
                    {t.description && <p className="text-xs text-text-secondary mt-0.5">{t.description}</p>}
                    <p className="text-xs text-text-muted mt-1">{(t.blocks || []).length} Blöcke • {new Date(t.createdAt || t.created_at).toLocaleDateString('de-DE')}</p>
                  </div>
                  <div className="flex items-center gap-1 ml-3">
                    <button
                      onClick={() => handleApplyTemplate(t)}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs rounded-md transition-colors"
                    >
                      Laden
                    </button>
                    <button
                      onClick={() => handleDeleteTemplate(t.id)}
                      className="p-1.5 text-text-muted hover:text-red-400 hover:bg-red-900/20 rounded transition-colors"
                      title="Vorlage löschen"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-end pt-1">
            <button onClick={() => setShowTemplateLoadModal(false)} className="btn-ghost">Schließen</button>
          </div>
        </div>
      </Modal>

      {/* Neuen Interview-Partner erstellen Modal */}
      <Modal isOpen={showNewInterviewModal} onClose={() => setShowNewInterviewModal(false)} title="Interview-Partner erstellen">
        <div className="space-y-3">
          <div><label className="label">Name *</label><input className="input" value={newInterviewForm.name} onChange={e => setNewInterviewForm(p => ({ ...p, name: e.target.value }))} placeholder="Name des Gastes" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Unternehmen</label><input className="input" value={newInterviewForm.company} onChange={e => setNewInterviewForm(p => ({ ...p, company: e.target.value }))} /></div>
            <div><label className="label">Rolle / Position</label><input className="input" value={newInterviewForm.role} onChange={e => setNewInterviewForm(p => ({ ...p, role: e.target.value }))} /></div>
          </div>
          <div><label className="label">E-Mail</label><input className="input" type="email" value={newInterviewForm.email} onChange={e => setNewInterviewForm(p => ({ ...p, email: e.target.value }))} /></div>
          <div><label className="label">Gäste-Intro (für Moderation)</label><textarea className="input" rows={2} value={newInterviewForm.guestIntro} onChange={e => setNewInterviewForm(p => ({ ...p, guestIntro: e.target.value }))} placeholder="Kurze Vorstellung für die Moderation..." /></div>
          <div><label className="label">Bio</label><textarea className="input" rows={2} value={newInterviewForm.bio} onChange={e => setNewInterviewForm(p => ({ ...p, bio: e.target.value }))} /></div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => setShowNewInterviewModal(false)} className="btn-ghost flex-1">Abbrechen</button>
            <button onClick={handleCreateInterviewPartner} disabled={!newInterviewForm.name.trim()} className="btn-primary flex-1 disabled:opacity-50">Erstellen</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
