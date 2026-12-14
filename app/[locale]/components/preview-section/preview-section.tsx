"use client";

import { useTranslations } from "next-intl";
import type { FitMode } from "../../../../src/domain/booklet-utils";
import { BookletPreview } from "../../../components/booklet-preview";
import { FitModeSelector } from "../../../components/fit-mode-selector";
import { Field } from "../../../components/ui/field";
import styles from "./preview-section.module.css";

interface PreviewSectionProps {
  files: File[] | null;
  totalPages: number;
  fitMode: FitMode;
  bgColor: string;
  onFilesChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFitModeChange: (mode: FitMode) => void;
  onBgColorChange: (color: string) => void;
  onReorder: (files: File[]) => void;
}

export function PreviewSection({
  files,
  totalPages,
  fitMode,
  bgColor,
  onFilesChange,
  onFitModeChange,
  onBgColorChange,
  onReorder,
}: PreviewSectionProps) {
  const t = useTranslations("Home");

  return (
    <section>
      <h2 id="step2" className={styles.stepTitle}>
        {t("step2")}
      </h2>

      <div className={styles.controls}>
        <Field
          id="images"
          label={t("photosLabel")}
          hint={t("neededImages", { totalPages })}
          error={
            files && files.length < totalPages
              ? t("notEnoughFiles", { totalPages })
              : undefined
          }
        >
          <input
            type="file"
            id="images"
            name="images"
            className={styles.fileInput}
            multiple
            accept="image/*"
            onChange={onFilesChange}
          />
        </Field>

        <FitModeSelector value={fitMode} onChange={onFitModeChange} />

        {fitMode === "contain" && (
          <Field id="bgColor" label={t("bgColorLabel")}>
            <div className={styles.colorRow}>
              <input
                type="color"
                id="bgColor"
                name="bgColor"
                className={styles.colorInput}
                value={bgColor}
                onChange={(e) => onBgColorChange(e.target.value)}
              />
              <input
                type="text"
                className={styles.colorText}
                value={bgColor}
                onChange={(e) => onBgColorChange(e.target.value)}
                placeholder="#ffffff"
                maxLength={7}
              />
            </div>
          </Field>
        )}
      </div>

      <div className={styles.preview}>
        <h3 className={styles.previewHeading}>{t("previewLabel")}</h3>
        <p className={styles.help}>{t("previewHelp")}</p>
        <BookletPreview
          files={files}
          totalPages={totalPages}
          fitMode={fitMode}
          backgroundColor={bgColor}
          onReorder={onReorder}
        />
      </div>
    </section>
  );
}
