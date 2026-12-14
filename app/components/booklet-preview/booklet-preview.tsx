"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import type { FitMode } from "../../../src/domain/booklet-utils";
import { Button } from "../ui/button";
import styles from "./booklet-preview.module.css";

interface BookletPreviewProps {
  files: File[] | null;
  totalPages: number;
  fitMode?: FitMode;
  backgroundColor?: string;
  onReorder?: (files: File[]) => void;
}

export function BookletPreview({
  files,
  totalPages,
  fitMode = "stretch",
  backgroundColor,
  onReorder,
}: BookletPreviewProps) {
  const t = useTranslations("Home");
  const [imageUrls, setImageUrls] = useState<Map<number, string>>(new Map());
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showMoveModal, setShowMoveModal] = useState<number | null>(null);
  const [moveTarget, setMoveTarget] = useState("");
  const [moveError, setMoveError] = useState<string | null>(null);

  useEffect(() => {
    if (!files) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setImageUrls(new Map());
      return;
    }

    const urls = new Map<number, string>();
    files.forEach((file, i) => {
      urls.set(i, URL.createObjectURL(file));
    });
    setImageUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (overIndex !== index) setOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    const fromIndex = dragIndex;
    setDragIndex(null);
    setOverIndex(null);

    if (fromIndex === null || fromIndex === toIndex || !files) return;

    const reordered = [...files];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    onReorder?.(reordered);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  const handleCardClick = (index: number) => {
    if (!files || index >= files.length) return;
    setSelectedIndex(index);
    setShowMoveModal(index);
    setMoveTarget("");
    setMoveError(null);
  };

  const handleModalClose = () => {
    setShowMoveModal(null);
    setMoveTarget("");
    setMoveError(null);
  };

  const handleMoveConfirm = () => {
    if (showMoveModal === null || !files) return;

    const target = parseInt(moveTarget, 10);

    if (isNaN(target) || target < 1 || target > totalPages) {
      setMoveError(t("moveModalInvalid", { max: totalPages }));
      return;
    }

    const targetIndex = target - 1;

    if (targetIndex === showMoveModal) {
      handleModalClose();
      return;
    }

    const reordered = [...files];
    const [moved] = reordered.splice(showMoveModal, 1);
    reordered.splice(targetIndex, 0, moved);
    onReorder?.(reordered);
    handleModalClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleMoveConfirm();
    } else if (e.key === "Escape") {
      handleModalClose();
    }
  };

  if (!files || files.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>
          {t("previewNoFiles")}
        </p>
      </div>
    );
  }

  const spreads: number[][] = [];
  if (totalPages > 0) {
    spreads.push([0]);
    for (let i = 1; i < totalPages; i += 2) {
      spreads.push(i + 1 < totalPages ? [i, i + 1] : [i]);
    }
  }

  return (
    <>
    <div className={styles.spreads}>
      {spreads.map((spread, spreadIndex) => (
      <div
        key={spreadIndex}
        data-testid={`spread-${spreadIndex}`}
        className={styles.spread}
      >
      {spread.map((i) => {
        const url = imageUrls.get(i);
        const hasImage = i < files.length;
        const isDragging = dragIndex === i;
        const isSelected = selectedIndex === i;

        const cardClasses = [
          styles.card,
          isDragging ? styles.cardDragging : "",
          hasImage ? styles.cardDraggable : "",
          isSelected ? styles.cardSelected : "",
          spread.length === 1 && i === 0 ? styles.firstPage : "",
          spread.length === 1 && i !== 0 && i === totalPages - 1
            ? styles.lastPage
            : "",
        ]
          .filter(Boolean)
          .join(" ");

        const imageClasses = [
          styles.image,
          fitMode === "cover"
            ? styles.fitCover
            : fitMode === "contain"
              ? styles.fitContain
              : styles.fitFill,
        ].join(" ");

        return (
          <div
            key={i}
            data-testid={`page-card-${i}`}
            className={cardClasses}
            draggable={hasImage}
            aria-pressed={hasImage ? isSelected : undefined}
            onClick={hasImage ? () => handleCardClick(i) : undefined}
            onDragStart={
              hasImage ? (e) => handleDragStart(e, i) : undefined
            }
            onDragOver={
              hasImage ? (e) => handleDragOver(e, i) : undefined
            }
            onDrop={hasImage ? (e) => handleDrop(e, i) : undefined}
            onDragEnd={handleDragEnd}
          >
            <div
              className={styles.cardInner}
              style={
                fitMode === "contain" && backgroundColor
                  ? { backgroundColor }
                  : undefined
              }
            >
              <div className={styles.badge}>
                {t("previewPage", { number: i + 1 })}
              </div>

              {url ? (
                <img
                  src={url}
                  alt={t("previewPage", { number: i + 1 })}
                  className={imageClasses}
                  loading="lazy"
                  draggable={false}
                />
              ) : hasImage ? (
                <div className={styles.placeholder} />
              ) : (
                <div className={styles.emptyPage}>
                  <span>
                    —
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
      </div>
      ))}
    </div>
    {showMoveModal !== null && (
      <div
        data-testid="move-modal-overlay"
        className={styles.modalOverlay}
        onClick={handleModalClose}
      >
        <div
          className={styles.modal}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.modalHeader}>
            <h3>
              {t("moveModalTitle", { from: showMoveModal + 1 })}
            </h3>
            <Button
              variant="icon"
              size="sm"
              onClick={handleModalClose}
              aria-label="Close"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </Button>
          </div>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={moveTarget}
            onChange={(e) => {
              setMoveTarget(e.target.value);
              setMoveError(null);
            }}
            onKeyDown={handleInputKeyDown}
            className={styles.modalInput}
            autoFocus
          />
          {moveError && (
            <p className={styles.modalError}>
              {moveError}
            </p>
          )}
          <div className={styles.modalActions}>
            <Button variant="secondary" size="sm" onClick={handleModalClose}>
              {t("moveModalCancel")}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleMoveConfirm}>
              OK
            </Button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
