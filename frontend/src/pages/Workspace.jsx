import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { runApi, programsApi, examplesApi, apiErrorMessage } from "@/lib/api";
import { Logo } from "@/components/Logo";
import { CodeBlock } from "@/components/CodeHighlight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  Play,
  Loader2,
  Plus,
  Save,
  Share2,
  Download,
  Copy,
  Trash2,
  Search,
  FileCode2,
  Sparkles,
  ChevronDown,
  Terminal,
  Code2,
  User as UserIcon,
  LogOut,
  Zap,
  PanelLeft,
  MoreVertical,
  Eraser,
  Monitor,
  CheckCircle2,
  XCircle,
  Pencil,
  BookOpen,
  FileText,
} from "lucide-react";

const PLACEHOLDER = `Describe what you want in plain English. For example:

Add up all the even numbers between 1 and 100 and print the total.

Then press Run (or Ctrl/Cmd + Enter).`;

const LANG_LABEL = { python: "Python", javascript: "JavaScript", web: "Web App" };
const LANG_BADGE = { python: "python", javascript: "javascript", web: "html" };

function escapeHtmlDoc(s) {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Build the document rendered inside the live-preview iframe for ANY language.
function buildPreviewDoc(language, generatedCode, result) {
  if (language === "web") {
    return generatedCode || "";
  }
  const out = result?.stdout || "";
  const trimmed = out.trim();
  const looksHtml = /^<(?:!doctype|html|svg|div|section|main|body|header|footer|nav|article|h[1-6]|table|ul|ol|p|canvas|style|script|span|button|form|img)/i.test(
    trimmed
  );
  if (looksHtml) return trimmed;
  const body = out
    ? escapeHtmlDoc(out)
    : '<span class="flint-empty">(no visual output — this program printed nothing)</span>';
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:#ffffff;color:#0b0f14;margin:0;padding:20px;white-space:pre-wrap;word-break:break-word;line-height:1.6;font-size:13px}.flint-empty{color:#94a3b8}</style></head><body>${body}</body></html>`;
}

function StatusPill({ running, result }) {
  if (running) {
    return (
      <Badge data-testid="run-status-pill" className="gap-1.5 bg-[rgba(96,165,250,0.14)] text-[#60a5fa] border border-[rgba(96,165,250,0.3)] animate-flint-pulse">
        <span className="h-1.5 w-1.5 rounded-full bg-[#60a5fa]" /> Running
      </Badge>
    );
  }
  if (result && result.success) {
    return (
      <Badge data-testid="run-status-pill" className="gap-1.5 bg-[rgba(52,211,153,0.14)] text-[#34d399] border border-[rgba(52,211,153,0.3)]">
        <CheckCircle2 className="h-3.5 w-3.5" /> Success · {result.execution_time_ms}ms
      </Badge>
    );
  }
  if (result && !result.success) {
    return (
      <Badge data-testid="run-status-pill" className="gap-1.5 bg-[rgba(251,113,133,0.14)] text-[#fb7185] border border-[rgba(251,113,133,0.3)]">
        <XCircle className="h-3.5 w-3.5" /> Error
      </Badge>
    );
  }
  return (
    <Badge data-testid="run-status-pill" variant="outline" className="gap-1.5 text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60" /> Ready
    </Badge>
  );
}

export default function Workspace() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [programs, setPrograms] = useState([]);
  const [examples, setExamples] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [title, setTitle] = useState("Untitled program");
  const [source, setSource] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [language, setLanguage] = useState("python");

  const [consoleTab, setConsoleTab] = useState("output");
  const [showPython, setShowPython] = useState(true);
  const [search, setSearch] = useState("");
  const [sidebarTab, setSidebarTab] = useState("programs");

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const textareaRef = useRef(null);

  const onLanguageChange = (val) => {
    setLanguage(val);
    if (val === "web") setConsoleTab("preview");
    else if (consoleTab === "preview") setConsoleTab("output");
  };

  // ---------------- data loading ----------------
  const loadPrograms = useCallback(async () => {
    try {
      const { data } = await programsApi.list();
      setPrograms(data);
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not load your programs"));
    }
  }, []);

  useEffect(() => {
    loadPrograms();
    examplesApi.list().then(({ data }) => setExamples(data)).catch(() => {});
  }, [loadPrograms]);

  // ---------------- run ----------------
  const runProgram = useCallback(async () => {
    if (!source.trim()) {
      toast.error("Write an instruction first");
      return;
    }
    if (running) return;
    setRunning(true);
    setResult(null);
    try {
      const { data } = await runApi.run(source, language);
      setGeneratedCode(data.generated_code || "");
      setResult(data);
      setConsoleTab(language === "web" ? "preview" : data.success ? "output" : data.stderr ? "errors" : "output");
      if (!data.success && data.stderr) {
        // keep silent; console shows the error
      }
    } catch (e) {
      const msg = apiErrorMessage(e, "The interpreter failed to run");
      setResult({ stdout: "", stderr: msg, success: false, execution_time_ms: 0, truncated: false });
      setGeneratedCode("");
      setConsoleTab("errors");
      toast.error(msg);
    } finally {
      setRunning(false);
    }
  }, [source, running, language]);

  const onEditorKeyDown = (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      runProgram();
    }
  };

  // ---------------- programs ----------------
  const newProgram = () => {
    setActiveId(null);
    setTitle("Untitled program");
    setSource("");
    setGeneratedCode("");
    setResult(null);
    setIsPublic(false);
    setMobileSidebarOpen(false);
    textareaRef.current?.focus();
  };

  const saveProgram = async ({ silent = false } = {}) => {
    if (!source.trim()) {
      if (!silent) toast.error("Nothing to save yet");
      return null;
    }
    setSaving(true);
    try {
      const payload = {
        title: title || "Untitled program",
        english_source: source,
        language,
        last_code: generatedCode || "",
        last_output: result?.stdout || "",
        last_stderr: result?.stderr || "",
        last_success: result ? result.success : null,
      };
      let saved;
      if (activeId) {
        const { data } = await programsApi.update(activeId, payload);
        saved = data;
      } else {
        const { data } = await programsApi.create(payload);
        saved = data;
        setActiveId(data.id);
        setIsPublic(data.is_public);
      }
      await loadPrograms();
      if (!silent) toast.success("Program saved");
      return saved.id;
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not save program"));
      return null;
    } finally {
      setSaving(false);
    }
  };

  const openProgram = async (id) => {
    try {
      const { data } = await programsApi.get(id);
      setActiveId(data.id);
      setTitle(data.title);
      setSource(data.english_source || "");
      setLanguage(data.language || "python");
      setGeneratedCode(data.last_code || "");
      setIsPublic(data.is_public);
      const hasResult = data.last_output || data.last_stderr || data.last_success !== null;
      setResult(
        hasResult
          ? {
              stdout: data.last_output || "",
              stderr: data.last_stderr || "",
              success: data.last_success,
              execution_time_ms: 0,
              truncated: false,
            }
          : null
      );
      setConsoleTab(data.language === "web" ? "preview" : data.last_success === false ? "errors" : "output");
      setMobileSidebarOpen(false);
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not open program"));
    }
  };

  const confirmDelete = async () => {
    const id = deleteTarget;
    if (!id) return;
    try {
      await programsApi.remove(id);
      await loadPrograms();
      if (activeId === id) newProgram();
      toast.success("Program deleted");
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not delete program"));
    } finally {
      setDeleteTarget(null);
    }
  };

  const doRename = async () => {
    const name = renameValue.trim() || "Untitled program";
    setTitle(name);
    setRenameOpen(false);
    if (activeId) {
      try {
        await programsApi.update(activeId, { title: name });
        await loadPrograms();
        toast.success("Renamed");
      } catch (e) {
        toast.error(apiErrorMessage(e, "Could not rename"));
      }
    }
  };

  // ---------------- share / export ----------------
  const shareProgram = async () => {
    setSharing(true);
    try {
      let id = activeId;
      if (!id) {
        id = await saveProgram({ silent: true });
        if (!id) {
          setSharing(false);
          return;
        }
      }
      const { data } = await programsApi.toggleShare(id);
      setIsPublic(data.is_public);
      await loadPrograms();
      if (data.is_public) {
        const url = `${window.location.origin}/shared/${data.share_id}`;
        try {
          await navigator.clipboard.writeText(url);
        } catch (_) {}
        toast.success("Public link copied to clipboard", { description: url });
      } else {
        toast.message("Sharing turned off", { description: "This program is now private." });
      }
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not update sharing"));
    } finally {
      setSharing(false);
    }
  };

  const exportProgram = () => {
    const safe = (title || "flint-program").replace(/[^a-z0-9-_ ]/gi, "").trim().replace(/\s+/g, "-") || "flint-program";
    let content;
    let filename;
    let type = "text/plain;charset=utf-8";
    if (generatedCode && language === "web") {
      content = generatedCode;
      filename = `${safe}.html`;
      type = "text/html;charset=utf-8";
    } else if (generatedCode && language === "javascript") {
      content = generatedCode;
      filename = `${safe}.js`;
    } else if (generatedCode && language === "python") {
      content = generatedCode;
      filename = `${safe}.py`;
    } else {
      content = `# Flint program: ${title}\n\n## English source\n${source || "(empty)"}\n\n## Generated code\n${generatedCode || "(not generated yet)"}\n\n## Output\n${result?.stdout || result?.stderr || "(no output)"}\n`;
      filename = `${safe}.flint.txt`;
    }
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filename}`);
  };

  const copyText = async (text, label) => {
    if (!text) {
      toast.error("Nothing to copy");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch (_) {
      toast.error("Copy failed");
    }
  };

  const loadExample = (ex) => {
    setActiveId(null);
    setTitle(ex.title);
    setSource(ex.english_source);
    setLanguage("python");
    setGeneratedCode("");
    setResult(null);
    setIsPublic(false);
    setMobileSidebarOpen(false);
    setSidebarTab("programs");
    toast.message("Example loaded", { description: "Press Run to execute it." });
  };

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return programs;
    return programs.filter(
      (p) => p.title.toLowerCase().includes(q) || (p.english_source || "").toLowerCase().includes(q)
    );
  }, [programs, search]);

  const groupedExamples = useMemo(() => {
    const map = {};
    examples.forEach((e) => {
      (map[e.category] = map[e.category] || []).push(e);
    });
    return map;
  }, [examples]);

  // ---------------- render pieces ----------------
  const SidebarContent = (
    <div className="flex flex-col h-full bg-card/40" data-testid="programs-sidebar">
      <div className="p-3 border-b border-border">
        <Tabs value={sidebarTab} onValueChange={setSidebarTab}>
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="programs" data-testid="sidebar-tab-programs" className="gap-1.5 text-xs">
              <FileCode2 className="h-3.5 w-3.5" /> Programs
            </TabsTrigger>
            <TabsTrigger value="examples" data-testid="sidebar-tab-examples" className="gap-1.5 text-xs">
              <BookOpen className="h-3.5 w-3.5" /> Examples
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {sidebarTab === "programs" ? (
        <>
          <div className="p-3 border-b border-border space-y-2">
            <Button onClick={newProgram} className="w-full gap-2 h-9" data-testid="new-program-button">
              <Plus className="h-4 w-4" /> New program
            </Button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search programs"
                className="pl-9 h-9 bg-background"
                data-testid="program-search-input"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto flint-scroll p-2" data-testid="programs-list">
            {filteredPrograms.length === 0 ? (
              <div className="text-center py-10 px-4">
                <FileCode2 className="h-8 w-8 mx-auto text-muted-foreground/40" />
                <p className="mt-3 text-sm text-muted-foreground">No saved programs yet</p>
                <p className="text-xs text-muted-foreground/70 mt-1">Write something and hit Save.</p>
              </div>
            ) : (
              filteredPrograms.map((p) => (
                <div
                  key={p.id}
                  data-testid="program-list-item"
                  onClick={() => openProgram(p.id)}
                  className={`group flex items-start gap-2 rounded-lg px-3 py-2.5 cursor-pointer transition-colors border ${
                    activeId === p.id
                      ? "bg-primary/10 border-primary/30"
                      : "border-transparent hover:bg-secondary/50"
                  }`}
                >
                  <FileText className={`h-4 w-4 mt-0.5 shrink-0 ${activeId === p.id ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{p.title}</p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {p.english_source || "empty"}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <button className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground transition-opacity" data-testid="program-actions-menu">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openProgram(p.id); }}>
                        <FileCode2 className="h-4 w-4 mr-2" /> Open
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setActiveId(p.id); setTitle(p.title); setRenameValue(p.title); setRenameOpen(true); }}>
                        <Pencil className="h-4 w-4 mr-2" /> Rename
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={(e) => { e.stopPropagation(); setDeleteTarget(p.id); }}>
                        <Trash2 className="h-4 w-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto flint-scroll p-2" data-testid="examples-list">
          {Object.keys(groupedExamples).map((cat) => (
            <div key={cat} className="mb-3">
              <p className="px-3 py-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">{cat}</p>
              {groupedExamples[cat].map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => loadExample(ex)}
                  data-testid="load-example-button"
                  className="w-full text-left rounded-lg px-3 py-2.5 hover:bg-secondary/50 transition-colors border border-transparent hover:border-border"
                >
                  <p className="text-sm font-medium flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-primary" /> {ex.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{ex.description}</p>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const EditorPane = (
    <div className="flex flex-col h-full editor-surface rounded-lg border border-[rgba(36,52,71,0.7)] overflow-hidden">
      <div className="flex items-center justify-between px-4 h-10 border-b border-[rgba(36,52,71,0.7)] shrink-0">
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <FileCode2 className="h-3.5 w-3.5 text-primary" /> {(title || "untitled").toLowerCase().replace(/\s+/g, "-")}.flint
        </div>
        <div className="flex items-center gap-3">
          <Select value={language} onValueChange={onLanguageChange}>
            <SelectTrigger className="h-7 w-[128px] bg-secondary/50 border-border text-xs" data-testid="language-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="python" data-testid="language-option-python">Python</SelectItem>
              <SelectItem value="javascript" data-testid="language-option-javascript">JavaScript</SelectItem>
              <SelectItem value="web" data-testid="language-option-web">Web App</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-[11px] text-muted-foreground/70 font-mono">{source.length} chars</span>
        </div>
      </div>
      <Textarea
        ref={textareaRef}
        value={source}
        onChange={(e) => setSource(e.target.value)}
        onKeyDown={onEditorKeyDown}
        data-testid="english-editor-textarea"
        spellCheck={false}
        placeholder={PLACEHOLDER}
        className="flex-1 resize-none rounded-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 font-mono text-[13.5px] leading-[1.7] p-4 flint-scroll text-foreground/95 placeholder:text-muted-foreground/50"
      />
      <div className="flex items-center justify-between px-4 h-10 border-t border-[rgba(36,52,71,0.7)] shrink-0">
        <span className="text-[11px] text-muted-foreground font-mono flex items-center gap-1.5">
          <Terminal className="h-3.5 w-3.5" /> Ctrl/Cmd + Enter to run
        </span>
        <Button size="sm" onClick={runProgram} disabled={running} className="gap-1.5 h-7" data-testid="editor-run-button">
          {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} Run
        </Button>
      </div>
    </div>
  );

  const ConsolePane = (
    <div className="flex flex-col h-full console-surface rounded-lg border border-[rgba(36,52,71,0.7)] overflow-hidden" data-testid="output-console">
      <div className={`flex items-center justify-between px-3 h-10 border-b border-[rgba(36,52,71,0.7)] shrink-0 ${running ? "bg-[rgba(96,165,250,0.06)]" : ""}`}>
        <Tabs value={consoleTab} onValueChange={setConsoleTab}>
          <TabsList className="h-8 bg-secondary/40">
            <TabsTrigger value="output" className="text-xs gap-1.5" data-testid="console-tab-output"><Terminal className="h-3.5 w-3.5" /> Output</TabsTrigger>
            <TabsTrigger value="preview" className="text-xs gap-1.5" data-testid="console-tab-preview"><Monitor className="h-3.5 w-3.5" /> Preview</TabsTrigger>
            <TabsTrigger value="errors" className="text-xs gap-1.5" data-testid="console-tab-errors">
              <XCircle className="h-3.5 w-3.5" /> Errors
              {result && result.stderr ? <span className="ml-1 h-1.5 w-1.5 rounded-full bg-[#fb7185]" /> : null}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-1">
          <StatusPill running={running} result={result} />
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7" data-testid="console-copy-button"
                  onClick={() => copyText(consoleTab === "errors" ? result?.stderr : result?.stdout, "Output")}>
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Copy output</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7" data-testid="console-clear-button"
                  onClick={() => { setResult(null); toast.message("Console cleared"); }}>
                  <Eraser className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Clear console</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {consoleTab === "preview" ? (
        <div className="flex-1 min-h-0 bg-white" data-testid="app-preview">
          {(language === "web" ? !!generatedCode : result && (result.stdout || result.success)) ? (
            <iframe
              title="App preview"
              data-testid="app-preview-iframe"
              sandbox="allow-scripts allow-modals allow-popups allow-forms"
              className="w-full h-full border-0 block bg-white"
              srcDoc={buildPreviewDoc(language, generatedCode, result)}
            />
          ) : (
            <div className="p-4 font-mono text-[12.5px] text-[#57657a]">
              {running ? "Building preview…" : "Run a program to see the live preview here."}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-auto flint-scroll p-4 font-mono text-[12.5px] leading-[1.6]" data-testid="console-lines">
          {running ? (
            <div className="text-[#60a5fa] flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Interpreting English and executing<span className="animate-blink">_</span></span>
            </div>
          ) : !result ? (
            <div className="text-muted-foreground/60">
              <span className="text-[#34d399]">flint &gt;</span> awaiting your command. Write an instruction and press Run.
            </div>
          ) : consoleTab === "errors" ? (
            result.stderr ? (
              <pre className="m-0 whitespace-pre-wrap text-[#fb7185]">{result.stderr}</pre>
            ) : (
              <div className="text-[#34d399] flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5" /> No errors. Clean run.</div>
            )
          ) : (
            <div>
              <div className="text-[rgba(169,182,199,0.75)] mb-2">
                <span className="text-[#34d399]">flint &gt;</span> run{result.execution_time_ms ? ` · finished in ${result.execution_time_ms}ms` : ""}
              </div>
              {result.stdout ? (
                <pre className="m-0 whitespace-pre-wrap text-[rgba(230,237,246,0.92)]">{result.stdout}</pre>
              ) : result.success ? (
                <span className="text-muted-foreground/70">(program ran successfully but printed nothing)</span>
              ) : (
                <span className="text-[#fb7185]">Program exited with an error. Check the Errors tab.</span>
              )}
              {result.truncated && <div className="mt-2 text-[#fbbf24]">[output truncated]</div>}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const PythonPane = (
    <div className="flex flex-col h-full editor-surface rounded-lg border border-[rgba(36,52,71,0.7)] overflow-hidden" data-testid="generated-python-panel">
      <div className="flex items-center justify-between px-4 h-10 border-b border-[rgba(36,52,71,0.7)] shrink-0">
        <span className="text-xs font-medium flex items-center gap-2"><Code2 className="h-4 w-4 text-primary" /> Generated code</span>
        <div className="flex items-center gap-1">
          <Badge variant="outline" className="text-[10px] font-mono">{LANG_BADGE[language] || "python"}</Badge>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyText(generatedCode, "Code")} data-testid="copy-generated-code">
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto flint-scroll py-2">
        {generatedCode ? (
          <CodeBlock code={generatedCode} testId="generated-python-code" />
        ) : (
          <div className="text-center px-4 py-12">
            <Code2 className="h-8 w-8 mx-auto text-muted-foreground/40" />
            <p className="mt-3 text-sm text-muted-foreground">Run a program to see the code that Flint generates.</p>
          </div>
        )}
      </div>
    </div>
  );

  // ---------------- topbar ----------------
  const Topbar = (
    <div className="sticky top-0 z-40 border-b border-border bg-[rgba(11,15,20,0.82)] backdrop-blur">
      <div className="flex items-center gap-3 px-3 sm:px-4 h-14">
        <div className="lg:hidden">
          <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="mobile-sidebar-trigger"><PanelLeft className="h-4 w-4" /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-[300px]">
              <SheetHeader className="p-4 border-b border-border">
                <SheetTitle className="flex items-center"><Logo /></SheetTitle>
              </SheetHeader>
              <div className="h-[calc(100vh-73px)]">{SidebarContent}</div>
            </SheetContent>
          </Sheet>
        </div>

        <Link to="/" className="hidden sm:block"><Logo /></Link>
        <Separator orientation="vertical" className="h-6 hidden sm:block" />

        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            data-testid="workspace-title-input"
            className="h-8 max-w-[240px] bg-transparent border-transparent hover:border-border focus-visible:border-border font-medium px-2"
          />
          {activeId && isPublic && <Badge variant="outline" className="gap-1 text-[10px] border-primary/30 text-primary hidden sm:flex"><Share2 className="h-3 w-3" /> Public</Badge>}
        </div>

        <div className="flex items-center gap-1.5">
          <Button onClick={runProgram} disabled={running} className="gap-2 h-9 px-4" data-testid="run-button">
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            <span className="hidden sm:inline">Run</span>
          </Button>

          <TooltipProvider delayDuration={200}>
            <div className="hidden md:flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="secondary" size="icon" className="h-9 w-9" onClick={() => saveProgram()} disabled={saving} data-testid="save-program-button">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Save program</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="secondary" size="icon" className="h-9 w-9" onClick={shareProgram} disabled={sharing} data-testid="share-program-button">
                    {sharing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className={`h-4 w-4 ${isPublic ? "text-primary" : ""}`} />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isPublic ? "Sharing on — click to make private" : "Share via public link"}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="secondary" size="icon" className="h-9 w-9" onClick={exportProgram} data-testid="export-program-button">
                    <Download className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Export to file</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant={showPython ? "secondary" : "ghost"} size="icon" className="h-9 w-9" onClick={() => setShowPython((s) => !s)} data-testid="toggle-python-button">
                    <Code2 className={`h-4 w-4 ${showPython ? "text-primary" : ""}`} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{showPython ? "Hide generated Python" : "Show generated Python"}</TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>

          {/* Mobile overflow actions */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="h-9 w-9 md:hidden" data-testid="mobile-actions-menu"><MoreVertical className="h-4 w-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => saveProgram()}><Save className="h-4 w-4 mr-2" /> Save</DropdownMenuItem>
              <DropdownMenuItem onClick={shareProgram}><Share2 className="h-4 w-4 mr-2" /> Share</DropdownMenuItem>
              <DropdownMenuItem onClick={exportProgram}><Download className="h-4 w-4 mr-2" /> Export</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowPython((s) => !s)}><Code2 className="h-4 w-4 mr-2" /> {showPython ? "Hide" : "Show"} Python</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Separator orientation="vertical" className="h-6 mx-1 hidden sm:block" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-9 w-9" data-testid="user-menu-trigger">
                <div className="h-7 w-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-xs font-semibold text-primary uppercase">
                  {(user?.email || "?")[0]}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Signed in as</span>
                <span className="truncate font-mono text-xs">{user?.email}</span>
                <Badge variant={user?.plan === "pro" ? "default" : "outline"} className="w-fit mt-1 capitalize gap-1">
                  {user?.plan === "pro" && <Zap className="h-3 w-3" />}{user?.plan} plan
                </Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {user?.plan !== "pro" && (
                <DropdownMenuItem onClick={() => navigate("/pricing")} data-testid="menu-upgrade"><Zap className="h-4 w-4 mr-2 text-primary" /> Upgrade to Pro</DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => navigate("/account")}><UserIcon className="h-4 w-4 mr-2" /> Account</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/pricing")}><Sparkles className="h-4 w-4 mr-2" /> Pricing</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => { logout(); navigate("/"); }}><LogOut className="h-4 w-4 mr-2" /> Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      {Topbar}

      {/* Desktop layout */}
      <div className="hidden lg:block flex-1 min-h-0">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="border-r border-border">
            {SidebarContent}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={showPython ? 54 : 80} minSize={35}>
            <ResizablePanelGroup direction="vertical" className="p-3 gap-3">
              <ResizablePanel defaultSize={56} minSize={20}>
                {EditorPane}
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={44} minSize={15}>
                {ConsolePane}
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          {showPython && (
            <>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={26} minSize={18} className="border-l border-border p-3">
                {PythonPane}
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>

      {/* Mobile / tablet layout */}
      <div className="lg:hidden flex-1 min-h-0 overflow-y-auto flint-scroll p-3 space-y-3">
        <div className="h-[46vh] min-h-[280px]">{EditorPane}</div>
        <div className="h-[42vh] min-h-[240px]">{ConsolePane}</div>
        {showPython && <div className="h-[42vh] min-h-[240px]">{PythonPane}</div>}
      </div>

      {/* Rename dialog */}
      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename program</DialogTitle>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && doRename()}
            data-testid="rename-input"
            autoFocus
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRenameOpen(false)}>Cancel</Button>
            <Button onClick={doRename} data-testid="rename-confirm-button">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this program?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. The program will be permanently removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" data-testid="confirm-delete-button">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
