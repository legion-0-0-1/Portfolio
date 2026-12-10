'use client';

import { useEffect, useRef, useState } from 'react';
import { Command } from 'cmdk';
import { usePageTransition } from './PageTransition';
import { useSound } from './SoundProvider';
import { PALETTE_ITEMS } from '@/lib/constants';
import styles from './CommandPalette.module.css';

/** Dispatch this on window to open the palette from anywhere (e.g. the HUD chip). */
export const OPEN_PALETTE_EVENT = 'palette:open';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { navigate } = usePageTransition();
  const { toggle } = useSound();
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      // ⌘K / Ctrl+K toggles
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      // "/" opens, unless the user is typing somewhere
      const t = e.target as HTMLElement;
      const typing = t && (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable);
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen(true);
        return;
      }
      if (e.key === 'Escape') setOpen(false);
    };
    const openFromEvent = () => setOpen(true);

    window.addEventListener('keydown', down, { capture: true });
    window.addEventListener(OPEN_PALETTE_EVENT, openFromEvent);
    return () => {
      window.removeEventListener('keydown', down, { capture: true });
      window.removeEventListener(OPEN_PALETTE_EVENT, openFromEvent);
    };
  }, []);

  // Focus the input when opening; reset + restore focus when closing
  useEffect(() => {
    if (open) {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      const id = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
    setSearch('');
    if (returnFocusRef.current && document.contains(returnFocusRef.current)) {
      returnFocusRef.current.focus({ preventScroll: true });
    }
    returnFocusRef.current = null;
  }, [open]);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <div
      className={`${styles.overlay} ${open ? styles.isOpen : ''}`}
      onClick={() => setOpen(false)}
      aria-hidden={!open}
      inert={!open}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className={styles.root} label="Command menu" loop>
          <div className={styles.inputWrapper}>
            <Command.Input
              ref={inputRef}
              value={search}
              onValueChange={setSearch}
              placeholder="Type a command or search..."
              className={styles.input}
            />
            <kbd className={styles.esc}>Esc</kbd>
          </div>

          <Command.List className={styles.list}>
            <Command.Empty className={styles.empty}>No results found.</Command.Empty>

            <Command.Group heading="Navigation" className={styles.group}>
              {PALETTE_ITEMS.filter((i) => i.type === 'view').map((item) => (
                <Command.Item
                  key={item.value}
                  value={item.label}
                  onSelect={() => runCommand(() => navigate(item.value))}
                  className={styles.item}
                >
                  <span className={styles.label}>{item.label}</span>
                  <span className={styles.hint}>{item.hint}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Links" className={styles.group}>
              {PALETTE_ITEMS.filter((i) => i.type === 'external').map((item) => (
                <Command.Item
                  key={item.label}
                  value={item.label}
                  onSelect={() =>
                    runCommand(() => {
                      if (item.value.startsWith('mailto:')) {
                        window.location.href = item.value;
                      } else {
                        window.open(item.value, '_blank', 'noopener,noreferrer');
                      }
                    })
                  }
                  className={styles.item}
                >
                  <span className={styles.label}>{item.label}</span>
                  <span className={styles.hint}>{item.hint} ↗</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Actions" className={styles.group}>
              {PALETTE_ITEMS.filter((i) => i.type === 'action').map((item) => (
                <Command.Item
                  key={item.label}
                  value={item.label}
                  onSelect={() =>
                    runCommand(() => {
                      if (item.value === 'toggle-sound') toggle();
                    })
                  }
                  className={styles.item}
                >
                  <span className={styles.label}>{item.label}</span>
                  <span className={styles.hint}>{item.hint}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
