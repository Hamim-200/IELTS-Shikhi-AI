import { View } from "react-native";
import { Text, type TextLook } from "@/components/ui";
import { font } from "@/lib/theme";
import { isBangla } from "@/lib/format";
import { toBlocks, toPieces, toSections, type Block } from "@/lib/rich-text";

// Lesson text with headings, lists, bold and italics.

export function Line({ text, ...look }: { text: string } & TextLook) {
  const base = isBangla(text) ? { fontFamily: font.bn } : null;
  return (
    <Text {...look} style={base}>
      {toPieces(text).map((piece, index) => (
        <Text key={index} {...look} kind={piece.bold ? "bold" : look.kind} style={piece.italic ? { fontStyle: "italic" } : null}>{piece.text}</Text>
      ))}
    </Text>
  );
}

export function Blocks({ blocks, ...look }: { blocks: Block[] } & TextLook) {
  return (
    <View style={{ gap: 12 }}>
      {blocks.map((block, index) => (
        <View key={index} style={{ gap: 6 }}>
          {block.items.map((item, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 9 }}>
              {block.type !== "p" && <Text {...look} kind="bold">{block.type === "ul" ? "•" : `${i + 1}.`}</Text>}
              <View style={{ flex: 1 }}><Line text={item} {...look} /></View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

export function RichText({ text, ...look }: { text: string } & TextLook) {
  return (
    <View style={{ gap: 18 }}>
      {toSections(text).map((section, index) => (
        <View key={index} style={{ gap: 8 }}>
          {section.title ? <Text {...look} kind="title" size="lg">{section.title}</Text> : null}
          <Blocks blocks={toBlocks(section.text)} {...look} />
        </View>
      ))}
    </View>
  );
}
