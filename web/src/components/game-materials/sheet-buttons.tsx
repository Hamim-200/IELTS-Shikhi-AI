"use client";

import { useRef } from "react";
import { Download, FileUp } from "lucide-react";
import { toast } from "sonner";
import { buttonOutline } from "@/components/learning/ui";
import { SheetError } from "@/lib/sheets/workbook";

type Props = {
  /** Reads the chosen file. A SheetError's text is shown to the teacher. */
  onFile: (file: File) => Promise<void>;
  sample: () => Uint8Array<ArrayBuffer>;
  sampleName: string;
};

/** "Upload Excel or CSV" and "Get an example file". Nothing is saved: the file only fills the form. */
export function SheetButtons({ onFile, sample, sampleName }: Props) {
  const input = useRef<HTMLInputElement>(null);

  async function open(file: File) {
    try {
      await onFile(file);
    } catch (error) {
      if (!(error instanceof SheetError)) console.error(error);
      toast.error(error instanceof SheetError ? error.message : "We couldn't open this file. Save it again as .xlsx and try once more.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([sample()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = sampleName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => input.current?.click()} className={buttonOutline}><FileUp aria-hidden="true" className="size-4" />Upload Excel or CSV</button>
      <button type="button" onClick={download} className={buttonOutline}><Download aria-hidden="true" className="size-4" />Get an example file</button>
      <input
        ref={input}
        type="file"
        accept=".xlsx,.csv"
        aria-label="Excel or CSV file"
        className="hidden"
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          event.target.value = "";
          if (chosen) void open(chosen);
        }}
      />
    </div>
  );
}
