"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { generatePdf, getPagesPerSheet } from "../../src/domain/booklet-utils";
import type { BookletSize, FitMode } from "../../src/domain/booklet-utils";

const DEFAULT_SIZE: BookletSize = "A5";
const MAX_SHEETS = 50;

export function useBookletForm() {
  const t = useTranslations("Home");
  const [size, setSizeState] = useState<BookletSize>(DEFAULT_SIZE);
  const [totalPages, setTotalPagesState] = useState(() =>
    getPagesPerSheet(DEFAULT_SIZE),
  );
  const [files, setFiles] = useState<File[] | null>(null);
  const [fitMode, setFitMode] = useState<FitMode>("stretch");
  const [bgColor, setBgColor] = useState("#ffffff");

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const pagesPerSheet = getPagesPerSheet(size);
  const maxPages = MAX_SHEETS * pagesPerSheet;
  const numberOfSheets = totalPages / pagesPerSheet;

  const isPagesInvalid =
    totalPages < pagesPerSheet ||
    totalPages > maxPages ||
    totalPages % pagesPerSheet !== 0;

  const isDisabled =
    files === null || files.length < totalPages || isPagesInvalid;

  const clampPages = (value: number) => {
    const safeValue = Number.isFinite(value) ? value : pagesPerSheet;
    const snapped = Math.ceil(safeValue / pagesPerSheet) * pagesPerSheet;
    return Math.min(maxPages, Math.max(pagesPerSheet, snapped));
  };

  const setTotalPages = (value: number) => {
    setTotalPagesState(clampPages(value));
  };

  const setSize = (nextSize: BookletSize) => {
    setSizeState(nextSize);

    const nextPagesPerSheet = getPagesPerSheet(nextSize);
    const nextMaxPages = MAX_SHEETS * nextPagesPerSheet;

    setTotalPagesState((current) => {
      const snapped =
        Math.ceil(current / nextPagesPerSheet) * nextPagesPerSheet;
      return Math.min(nextMaxPages, Math.max(nextPagesPerSheet, snapped));
    });
  };

  const onChangeFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    setFiles(fileList ? Array.from(fileList) : null);
  };

  const handleReorder = (newOrder: File[]) => {
    setFiles(newOrder);
  };

  const handleDownload = async () => {
    if (!files || isPagesInvalid) return;
    setIsGenerating(true);
    setError(null);
    try {
      await generatePdf(
        numberOfSheets,
        size,
        fitMode,
        bgColor,
        files,
        (current, total) => {
          setProgress({ current, total });
        },
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t("generatingError"));
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    size,
    setSize,
    totalPages,
    setTotalPages,
    pagesPerSheet,
    maxPages,
    numberOfSheets,
    files,
    setFiles,
    fitMode,
    setFitMode,
    bgColor,
    setBgColor,
    isGenerating,
    error,
    progress,
    isPagesInvalid,
    isDisabled,
    onChangeFiles,
    handleReorder,
    handleDownload,
  };
}
