"use client";

import { useState, type ReactNode } from "react";
import { TextAlign } from "@tiptap/extension-text-align";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Link2, List, ListOrdered, Redo2, RemoveFormatting, Underline, Undo2, type LucideIcon } from "lucide-react";
import { button, buttonOutline, inputBox } from "@/components/learning/ui";
import { isLink, type NewsletterDoc } from "@/lib/newsletter/doc";
import { cn } from "@/lib/utils";

// The message box of the newsletter, with a toolbar like in Word or Gmail.
// It only offers what lib/newsletter/doc.ts allows, so everything pasted from elsewhere is reduced to that.

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: { openOnClick: false, defaultProtocol: "https", isAllowedUri: (url) => isLink(url) || /^[\w-]+(\.[\w-]+)+/.test(url) },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
  }),
  TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right"] }),
];

const textBox = cn(
  "min-h-72 px-4 py-3 text-base leading-relaxed outline-none [overflow-wrap:anywhere]",
  "[&_p]:mb-3 [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:font-heading [&_h3]:text-lg [&_h3]:font-bold",
  "[&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li_p]:mb-1 [&_a]:text-primary [&_a]:underline",
  // In a centered line of a list, the dot stands next to the text, like in the email.
  "[&_li:has(>p:first-child[style*=center])]:list-inside [&_li:has(>p:first-child[style*=center])]:text-center [&_li:has(>p:first-child[style*=right])]:list-inside [&_li:has(>p:first-child[style*=right])]:text-right",
  "[&_li>p:first-child[style*=center]]:inline [&_li>p:first-child[style*=right]]:inline",
);

type Props = { labelledBy: string; onChange: (doc: NewsletterDoc) => void };

export function MessageEditor({ labelledBy, onChange }: Props) {
  const editor = useEditor({
    extensions,
    immediatelyRender: false, // the server can't draw the editor
    editorProps: { attributes: { class: textBox, role: "textbox", "aria-multiline": "true", "aria-labelledby": labelledBy } },
    // A plain copy: React can't send the editor's own attribute objects (they have no prototype) to a server action.
    onUpdate: ({ editor }) => onChange(JSON.parse(JSON.stringify(editor.getJSON())) as NewsletterDoc),
  });
  return (
    <div className="mt-1.5 rounded-xl border border-border bg-card transition-colors focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
      {editor ? <Toolbar editor={editor} /> : <div className="h-[3.25rem] border-b border-border" />}
      <EditorContent editor={editor} className="max-h-[32rem] min-h-72 overflow-y-auto" />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const now = useEditorState({
    editor,
    selector: ({ editor }) => ({
      style: editor.isActive("heading", { level: 2 }) ? "2" : editor.isActive("heading", { level: 3 }) ? "3" : "text",
      inList: editor.isActive("listItem"),
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      center: editor.isActive({ textAlign: "center" }),
      right: editor.isActive({ textAlign: "right" }),
      bullets: editor.isActive("bulletList"),
      numbers: editor.isActive("orderedList"),
      link: editor.isActive("link"),
      undo: editor.can().undo(),
      redo: editor.can().redo(),
    }),
  });
  /** The address someone is typing. Null when the link row is closed. */
  const [address, setAddress] = useState<string | null>(null);
  const run = () => editor.chain().focus();

  return (
    <>
      <div role="group" aria-label="Formatting" className="flex flex-wrap items-center gap-1 border-b border-border p-1.5">
        <select
          aria-label="Text style"
          value={now.style}
          disabled={now.inList}
          onChange={(event) => {
            const { value } = event.target;
            if (value === "text") run().setParagraph().run();
            else run().setHeading({ level: value === "2" ? 2 : 3 }).run();
          }}
          className="h-9 rounded-lg border border-border bg-card px-2 text-sm font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
        >
          <option value="text">Normal text</option>
          <option value="2">Heading</option>
          <option value="3">Small heading</option>
        </select>
        <Divider />
        <Tool icon={Bold} label="Bold" keys="Ctrl+B" on={now.bold} onClick={() => run().toggleBold().run()} />
        <Tool icon={Italic} label="Italic" keys="Ctrl+I" on={now.italic} onClick={() => run().toggleItalic().run()} />
        <Tool icon={Underline} label="Underline" keys="Ctrl+U" on={now.underline} onClick={() => run().toggleUnderline().run()} />
        <Divider />
        <Tool icon={AlignLeft} label="Left" keys="Ctrl+Shift+L" on={!now.center && !now.right} onClick={() => run().unsetTextAlign().run()} />
        <Tool icon={AlignCenter} label="Center" keys="Ctrl+Shift+E" on={now.center} onClick={() => run().setTextAlign("center").run()} />
        <Tool icon={AlignRight} label="Right" keys="Ctrl+Shift+R" on={now.right} onClick={() => run().setTextAlign("right").run()} />
        <Divider />
        <Tool icon={List} label="List with dots" keys="Ctrl+Shift+8" on={now.bullets} onClick={() => run().toggleBulletList().run()} />
        <Tool icon={ListOrdered} label="List with numbers" keys="Ctrl+Shift+7" on={now.numbers} onClick={() => run().toggleOrderedList().run()} />
        <Tool icon={Link2} label="Link" on={now.link || address !== null} onClick={() => setAddress(address === null ? String(editor.getAttributes("link").href ?? "") : null)} />
        <Divider />
        <Tool icon={RemoveFormatting} label="Remove formatting" onClick={() => run().unsetAllMarks().clearNodes().unsetTextAlign().run()} />
        <Tool icon={Undo2} label="Undo" keys="Ctrl+Z" disabled={!now.undo} onClick={() => run().undo().run()} />
        <Tool icon={Redo2} label="Redo" keys="Ctrl+Y" disabled={!now.redo} onClick={() => run().redo().run()} />
      </div>
      {address !== null && <LinkRow editor={editor} start={address} linked={now.link} onClose={() => setAddress(null)} />}
    </>
  );
}

const Divider = () => <span aria-hidden="true" className="mx-0.5 h-6 w-px bg-border" />;

function Tool({ icon: Icon, label, keys, on, disabled, onClick }: { icon: LucideIcon; label: string; keys?: string; on?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={keys ? `${label} (${keys})` : label}
      aria-pressed={on}
      disabled={disabled}
      // Keeps the selected text selected.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn("inline-flex size-9 items-center justify-center rounded-lg outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-40", on ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted")}
    >
      <Icon aria-hidden="true" className="size-[18px]" />
    </button>
  );
}

function LinkRow({ editor, start, linked, onClose }: { editor: Editor; start: string; linked: boolean; onClose: () => void }): ReactNode {
  const [address, setAddress] = useState(start);
  const [wrong, setWrong] = useState(false);

  function apply() {
    const typed = address.trim();
    // "example.com" is meant as a web address.
    const href = isLink(typed) || !/^[\w-]+(\.[\w-]+)+/.test(typed) ? typed : `https://${typed}`;
    if (!isLink(href)) return setWrong(true);
    const chain = editor.chain().focus().extendMarkRange("link");
    // Nothing selected: the address itself becomes the text.
    if (editor.state.selection.empty && !linked) chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
    onClose();
  }

  return (
    <div className="border-b border-border p-2">
      <div className="flex flex-wrap gap-2">
        <input
          autoFocus
          aria-label="Link address"
          aria-invalid={wrong || undefined}
          value={address}
          onChange={(event) => {
            setAddress(event.target.value);
            setWrong(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault(); // not the whole newsletter
              apply();
            } else if (event.key === "Escape") {
              onClose();
              editor.commands.focus();
            }
          }}
          placeholder="https://… or /games"
          autoCapitalize="none"
          className={cn(inputBox, "h-9 min-w-40 flex-1 py-0")}
        />
        <button type="button" onClick={apply} className={cn(button, "h-9")}>Add link</button>
        {linked && (
          <button
            type="button"
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              onClose();
            }}
            className={cn(buttonOutline, "h-9")}
          >
            Remove link
          </button>
        )}
      </div>
      {wrong && <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">Write a web address like https://example.com, or a page of this site like /games.</p>}
    </div>
  );
}
