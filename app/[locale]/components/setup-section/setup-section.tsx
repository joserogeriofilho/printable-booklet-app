"use client";

import { useTranslations } from "next-intl";
import type { BookletSize } from "../../../../src/domain/booklet-utils";
import { Field } from "../../../components/ui/field";
import { Select } from "../../../components/ui/select";
import { Stepper } from "../../../components/ui/stepper";
import styles from "./setup-section.module.css";

interface SetupSectionProps {
  size: BookletSize;
  onSizeChange: (size: BookletSize) => void;
  pages: number;
  onPagesChange: (pages: number) => void;
  pagesPerSheet: number;
  maxPages: number;
  isPagesInvalid: boolean;
}

export function SetupSection({
  size,
  onSizeChange,
  pages,
  onPagesChange,
  pagesPerSheet,
  maxPages,
  isPagesInvalid,
}: SetupSectionProps) {
  const t = useTranslations("Home");

  return (
    <section>
      <h2 id="step1" className={styles.stepTitle}>
        {t("step1")}
      </h2>

      <div className={styles.stepBody}>
        <Field id="size" label={t("sizeLabel")}>
          <Select
            id="size"
            name="size"
            value={size}
            onChange={(e) => onSizeChange(e.target.value as BookletSize)}
          >
            <option value="A5">A5 — 148 × 210 mm</option>
            <option value="A6">A6 — 105 × 148 mm</option>
            <option value="A7">A7 — 74 × 105 mm</option>
            <option value="A8">A8 — 52 × 74 mm</option>
          </Select>
        </Field>

        <Field
          id="pages"
          label={t("pagesLabel")}
          hint={t("pagesRange", { min: pagesPerSheet, max: maxPages })}
          error={isPagesInvalid ? t("pagesError") : undefined}
        >
          <Stepper
            id="pages"
            value={pages}
            onChange={onPagesChange}
            min={pagesPerSheet}
            max={maxPages}
            step={pagesPerSheet}
            decreaseLabel={t("decreasePages")}
            increaseLabel={t("increasePages")}
          />
          <p className={styles.note}>
            {t("pagesPerSheetHint", { count: pagesPerSheet })}
          </p>
        </Field>
      </div>
    </section>
  );
}
