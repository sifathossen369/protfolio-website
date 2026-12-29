import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Copy,
  Download,
  FileText,
  MessageSquare,
  Search,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';
import {
  NAV_ITEMS,
  TECH_NODES,
  type ProfileData,
  type SectionId,
} from '../data/portfolioData';
import type { SculptureMode } from './ObsidianSculpture';

interface CommandPaletteProps {
  isOpen: boolean;
  profile: ProfileData;
  sculptureMode: SculptureMode;
  onClose: () => void;
  onNavigate: (id: SectionId) => void;
  onOpenRagDemo: () => void;
  onSelectSkill: (skillId: string) => void;
  onOpenChat: () => void;
  onDownloadVCard: () => void;
  onDownloadSummary: () => void;
  onChangeSculptureMode: (mode: SculptureMode) => void;
}

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Digital Actions' | 'Skills';
  label: string;
  hint: string;
  keywords: string;
  action: () => void;
}

export function CommandPalette({
  isOpen,
  profile,
  sculptureMode,
  onClose,
  onNavigate,
  onOpenRagDemo,
  onSelectSkill,
  onOpenChat,
  onDownloadVCard,
  onDownloadSummary,
  onChangeSculptureMode,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setStatusNotice(null);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const copyQuick = (value: string, label: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setStatusNotice(`${label} copied: ${value}`);
    window.setTimeout(() => {
      setStatusNotice(null);
      onClose();
    }, 850);
  };

  const items = useMemo<CommandItem[]>(() => {
    const nextMode: SculptureMode =
      sculptureMode === 'obsidian'
        ? 'wireframe'
        : sculptureMode === 'wireframe'
        ? 'brass'
        : 'obsidian';

    const navCommands: CommandItem[] = NAV_ITEMS.map((item) => ({
      id: `nav-${item.id}`,
      group: 'Navigation',
      label: `Go to ${item.label}`,
      hint: `#${item.id}`,
      keywords: `section navigate jump ${item.label} ${item.id}`,
      action: () => {
        onNavigate(item.id);
        onClose();
      },
    }));

    const digitalActions: CommandItem[] = [
      {
        id: 'act-rag-sim',
        group: 'Digital Actions',
        label: 'Try Interactive LangGraph + RAG Simulator',
        hint: 'Live Workflow',
        keywords: 'rag langgraph simulator interactive workflow demo trace',
        action: () => {
          onClose();
          onOpenRagDemo();
        },
      },
      {
        id: 'act-whatsapp',
        group: 'Digital Actions',
        label: 'Open WhatsApp Direct Message Assistant',
        hint: profile.phone,
        keywords: 'whatsapp chat direct message bot contact',
        action: () => {
          onClose();
          onOpenChat();
        },
      },
      {
        id: 'act-summary',
        group: 'Digital Actions',
        label: 'Download Technical Resume Brief (.txt)',
        hint: 'Snapshot',
        keywords: 'resume cv summary export download dossier',
        action: () => {
          onDownloadSummary();
          onClose();
        },
      },
      {
        id: 'act-vcard',
        group: 'Digital Actions',
        label: 'Download Digital Contact Card (.vcf)',
        hint: 'vCard 3.0',
        keywords: 'vcard contact download save phone email',
        action: () => {
          onDownloadVCard();
          onClose();
        },
      },
      {
        id: 'act-copy-email',
        group: 'Digital Actions',
        label: 'Copy Direct Email Address',
        hint: profile.email,
        keywords: 'email mail copy contact',
        action: () => copyQuick(profile.email, 'Email'),
      },
      {
        id: 'act-copy-phone',
        group: 'Digital Actions',
        label: 'Copy Phone / WhatsApp Number',
        hint: profile.phone,
        keywords: 'phone mobile whatsapp number copy',
        action: () => copyQuick(profile.phone, 'Phone'),
      },
      {
        id: 'act-sculpture',
        group: 'Digital Actions',
        label: `Cycle 3D Sculpture Finish (Next: ${nextMode})`,
        hint: `Active: ${sculptureMode}`,
        keywords: '3d sculpture wireframe brass obsidian webgl finish mode',
        action: () => {
          onChangeSculptureMode(nextMode);
          onNavigate('home');
          onClose();
        },
      },
    ];

    const skillCommands: CommandItem[] = TECH_NODES.map((node) => ({
      id: `skill-${node.id}`,
      group: 'Skills',
      label: `Inspect Skill: ${node.name}`,
      hint: node.statusNote || 'Stack Node',
      keywords: `skill tech stack ${node.name} ${node.role}`,
      action: () => {
        onSelectSkill(node.id);
        onNavigate('expertise');
        onClose();
      },
    }));

    return [...digitalActions, ...navCommands, ...skillCommands];
  }, [
    profile,
    sculptureMode,
    onNavigate,
    onOpenRagDemo,
    onClose,
    onOpenChat,
    onDownloadSummary,
    onDownloadVCard,
    onChangeSculptureMode,
    onSelectSkill,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      data-testid="command-palette"
      className="fixed inset-0 z-[80] flex items-start justify-center bg-[#070709]/80 backdrop-blur-sm px-4 pt-[12vh]"
      onClick={onClose}
    >
      <div
        className="bento-card w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#F4F0E8]/10 bg-[#070709] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#D69E52]" aria-hidden="true" />
          <label htmlFor="command-palette-input" className="sr-only">
            Search skills, sections, or actions
          </label>
          <input
            ref={inputRef}
            id="command-palette-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search RAG simulator, LangGraph, Pandas, WhatsApp, sections..."
            className="min-w-0 flex-1 bg-transparent text-sm text-[#F4F0E8] placeholder:text-[#6E6A64] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F4F0E8]/15 text-[#A29D95] hover:text-[#F4F0E8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {statusNotice && (
          <div className="border-b border-[#D69E52]/30 bg-[#D69E52]/10 px-4 py-2 font-mono text-xs text-[#D69E52]">
            {statusNotice}
          </div>
        )}

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-[#F4F0E8]/[0.06]">
          {filtered.length === 0 ? (
            <div className="px-5 py-10 text-center text-xs text-[#A29D95]">
              No matching command or skill found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[#16161C]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.id === 'act-rag-sim' ? (
                    <Workflow className="h-3.5 w-3.5 shrink-0 text-[#D69E52]" aria-hidden="true" />
                  ) : item.id === 'act-whatsapp' ? (
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#D69E52]" aria-hidden="true" />
                  ) : item.id === 'act-summary' ? (
                    <FileText className="h-3.5 w-3.5 shrink-0 text-[#D69E52]" aria-hidden="true" />
                  ) : item.id === 'act-vcard' ? (
                    <Download className="h-3.5 w-3.5 shrink-0 text-[#D69E52]" aria-hidden="true" />
                  ) : item.id.startsWith('act-copy') ? (
                    <Copy className="h-3.5 w-3.5 shrink-0 text-[#D69E52]" aria-hidden="true" />
                  ) : item.id === 'act-sculpture' ? (
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D69E52]" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#6E6A64]" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F4F0E8]">
                      {item.label}
                    </p>
                    <p className="font-mono text-[10px] text-[#6E6A64]">
                      {item.group}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[#A29D95]">
                  {item.hint}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#F4F0E8]/10 bg-[#070709] px-4 py-2.5 font-mono text-[10px] text-[#6E6A64]">
          <span>{profile.name} · Command Menu</span>
          <span>ESC to close · ⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
