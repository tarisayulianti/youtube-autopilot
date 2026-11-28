/**
 * S2: Modal konfirmasi di dalam aplikasi — pengganti popup native browser
 * (window.confirm / window.prompt) untuk aksi destruktif.
 *
 * Masalah yang diperbaiki: aksi hapus / disconnect / kill-switch memakai
 * popup native yang tidak konsisten dengan tampilan app, tidak bisa
 * menampilkan konsekuensi dengan jelas, dan tombol default-nya mudah
 * terklik tanpa baca. Modal ini:
 * - menampilkan judul + pesan + daftar konsekuensi (termasuk yang tidak
 *   bisa dibatalkan) sebelum aksi jalan,
 * - tombol "Batal" yang aman dan difokuskan secara default (pilihan aman
 *   adalah default untuk aksi destruktif),
 * - tombol konfirmasi tegas (merah untuk aksi destruktif),
 * - Esc atau klik backdrop = batal (aksi TIDAK jalan),
 * - varian `input` untuk aksi yang butuh alasan/teks sebelum jalan
 *   (pengganti window.prompt): batal = tidak ada aksi, konfirmasi =
 *   onConfirm menerima isi input.
 */
import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

export interface ConfirmDialogInput {
  /** Label di atas kolom input. */
  label: string;
  /** Nilai awal kolom input. */
  defaultValue?: string;
  placeholder?: string;
}

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  /** Konsekuensi yang akan terjadi bila dikonfirmasi (ditampilkan sebagai daftar). */
  details?: string[];
  confirmLabel?: string;
  cancelLabel?: string;
  /** Bila true (default), tombol konfirmasi berwarna merah. */
  danger?: boolean;
  /** Bila diisi, modal menampilkan kolom input (pengganti window.prompt). */
  input?: ConfirmDialogInput;
  onConfirm: (inputValue?: string) => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  message,
  details,
  confirmLabel = "Ya, lanjutkan",
  cancelLabel = "Batal",
  danger = true,
  input,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [inputValue, setInputValue] = useState(input?.defaultValue ?? "");
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset nilai input + fokus ke pilihan yang aman setiap kali modal dibuka.
  useEffect(() => {
    if (!open) return;
    setInputValue(input?.defaultValue ?? "");
    if (input) {
      inputRef.current?.focus();
      inputRef.current?.select();
    } else {
      cancelButtonRef.current?.focus();
    }
  }, [open, input?.defaultValue, input ? "with-input" : "no-input"]);

  // Esc = batal.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const handleConfirm = () => {
    onConfirm(input ? inputValue : undefined);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      onClick={onCancel}
      role="presentation"
    >
      <div
        className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4 shadow-2xl"
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <AlertTriangle
              className={`w-5 h-5 shrink-0 ${danger ? "text-rose-400" : "text-amber-400"}`}
            />
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup"
            className="text-slate-400 hover:text-white transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">{message}</p>

        {details && details.length > 0 && (
          <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside bg-white/[0.03] border border-white/5 rounded-xl p-3">
            {details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}

        {input && (
          <div className="space-y-1.5">
            <label
              htmlFor="confirm-dialog-input"
              className="text-xs font-bold text-slate-300"
            >
              {input.label}
            </label>
            <input
              id="confirm-dialog-input"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={input.placeholder}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleConfirm();
              }}
              className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            ref={cancelButtonRef}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-bold text-slate-200 hover:bg-white/10 transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`px-4 py-2 rounded-xl text-sm font-bold text-white transition ${
              danger
                ? "bg-rose-600 hover:bg-rose-500"
                : "bg-cyan-600 hover:bg-cyan-500"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
