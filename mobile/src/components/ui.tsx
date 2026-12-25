import { type ReactNode } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text as NativeText, TextInput, View, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle } from "react-native";
import { router } from "expo-router";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle2, ChevronLeft, ChevronRight, CloudOff, Inbox, Lock, type LucideIcon } from "lucide-react-native";
import { Logo } from "@/components/logo";
import { isBangla } from "@/lib/format";
import { font, useColors, type Colors } from "@/lib/theme";

// The app's building blocks. Screens are made from these, so they all look the same.

type Kind = "heading" | "title" | "body" | "medium" | "bold";
type Size = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";
const sizes: Record<Size, [number, number]> = { xs: [12, 17], sm: [14, 20], md: [16, 24], lg: [18, 26], xl: [22, 29], xxl: [28, 35] };

export type TextLook = { kind?: Kind; size?: Size; color?: string; soft?: boolean; center?: boolean };

/** Text in the website's fonts. Bangla gets its own font automatically. */
export function Text({ kind = "body", size = "md", color, soft, center, style, children, ...rest }: TextProps & TextLook) {
  const colors = useColors();
  const bangla = isBangla(typeof children === "string" ? children : Array.isArray(children) ? children.filter((item) => typeof item === "string").join("") : "");
  const [fontSize, lineHeight] = sizes[size];
  const strong = kind !== "body" && kind !== "medium";
  const look: TextStyle = {
    fontFamily: bangla ? (strong ? font.bnBold : font.bn) : font[kind],
    fontSize: bangla ? fontSize + 1 : fontSize,
    lineHeight: bangla ? lineHeight + 4 : lineHeight,
    color: color ?? (soft ? colors.soft : colors.text),
    textAlign: center ? "center" : undefined,
  };
  return <NativeText maxFontSizeMultiplier={1.5} {...rest} style={[look, style]}>{children}</NativeText>;
}

type ScreenProps = {
  children: ReactNode;
  title?: string;
  text?: string;
  back?: boolean;
  right?: ReactNode;
  refresh?: { refreshing: boolean; refresh: () => void };
  footer?: ReactNode;
};
/** A scrolling page with the logo and a title. `back` shows the back button. */
export function Screen({ children, title, text, back, right, refresh, footer }: ScreenProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      {(back || right) && (
        <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
          {back ? <BackButton color={colors.text} /> : <View />}
          {right ?? <View style={{ paddingRight: 8 }}><Logo small /></View>}
        </View>
      )}
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingTop: back || right ? 4 : insets.top + 18, paddingBottom: 36 + (footer ? 0 : insets.bottom), gap: 18, width: "100%", maxWidth: 720, alignSelf: "center" }}
        keyboardShouldPersistTaps="handled"
        refreshControl={refresh && <RefreshControl refreshing={refresh.refreshing} onRefresh={refresh.refresh} tintColor={colors.primary} colors={[colors.primary]} />}
      >
        {!back && !right && <Logo />}
        {title && (
          <View style={{ gap: 4 }}>
            <Text kind="heading" size="xxl" accessibilityRole="header">{title}</Text>
            {text && <Text soft>{text}</Text>}
          </View>
        )}
        {children}
      </ScrollView>
      {footer && <View style={{ padding: 16, paddingBottom: insets.bottom + 12, backgroundColor: colors.card, borderTopWidth: 1, borderColor: colors.border }}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}
export function BackButton({ color }: { color: string }) {
  return (
    <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} style={({ pressed }) => [styles.icon, pressed && { opacity: 0.5 }]}>
      <ChevronLeft size={26} color={color} />
    </Pressable>
  );
}

export function Card({ children, title, action, style }: { children: ReactNode; title?: string; action?: { label: string; onPress: () => void }; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
      {(title || action) && (
        <View style={styles.between}>
          <Text kind="title" size="lg" accessibilityRole="header" style={{ flex: 1 }}>{title}</Text>
          {action && <TextButton label={action.label} onPress={action.onPress} />}
        </View>
      )}
      {children}
    </View>
  );
}

type ButtonProps = { label: string; onPress: () => void; icon?: LucideIcon; look?: "main" | "quiet" | "danger" | "gold"; busy?: boolean; disabled?: boolean; small?: boolean; style?: StyleProp<ViewStyle> };
export function Button({ label, onPress, icon: Icon, look = "main", busy, disabled, small, style }: ButtonProps) {
  const colors = useColors();
  const looks = {
    main: [colors.primary, colors.onPrimary, colors.primary],
    quiet: [colors.card, colors.text, colors.border],
    danger: [colors.card, colors.red, colors.border],
    gold: ["#f5a524", "#101c3d", "#f5a524"],
  };
  const [backgroundColor, color, borderColor] = looks[look];
  const off = disabled || busy;
  return (
    <Pressable onPress={onPress} disabled={off} accessibilityRole="button" accessibilityState={{ disabled: off, busy }} style={({ pressed }) => [styles.button, small && styles.small, { backgroundColor, borderColor, opacity: off ? 0.55 : pressed ? 0.8 : 1 }, style]}>
      {busy ? <ActivityIndicator size="small" color={color} /> : Icon && <Icon size={18} color={color} />}
      <Text kind="bold" size={small ? "sm" : "md"} color={color} numberOfLines={1} style={{ flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}
export function TextButton({ label, onPress, color }: { label: string; onPress: () => void; color?: string }) {
  const colors = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={10} style={({ pressed }) => pressed && { opacity: 0.5 }}>
      <Text kind="bold" size="sm" color={color ?? colors.primary}>{label}</Text>
    </Pressable>
  );
}

export type Tone = "plain" | "blue" | "green" | "amber" | "red";
export const toneColors = (colors: Colors): Record<Tone, [string, string]> => ({
  plain: [colors.muted, colors.soft],
  blue: [colors.tint, colors.onTint],
  green: [colors.greenBg, colors.green],
  amber: [colors.amberBg, colors.amber],
  red: [colors.redBg, colors.red],
});
export function Tag({ label, tone = "plain", icon: Icon }: { label: string; tone?: Tone; icon?: LucideIcon }) {
  const [backgroundColor, color] = toneColors(useColors())[tone];
  return (
    <View style={[styles.tag, { backgroundColor }]}>
      {Icon && <Icon size={12} color={color} />}
      <Text kind="bold" size="xs" color={color}>{label}</Text>
    </View>
  );
}
/** The tags on a lesson, practice set or test. */
export function AccessTag({ free, locked, score }: { free: boolean; locked: boolean; score?: number | null }) {
  if (score != null) return <Tag tone="green" icon={CheckCircle2} label={`Best ${score}%`} />;
  if (locked) return <Tag icon={Lock} label="Paid plan" />;
  return free ? <Tag tone="blue" label="Free" /> : null;
}

export function Bar({ value, label, color }: { value: number; label: string; color?: string }) {
  const colors = useColors();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: value }} style={{ height: 8, borderRadius: 4, backgroundColor: colors.muted, overflow: "hidden" }}>
      <View style={{ height: 8, borderRadius: 4, width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color ?? (value >= 100 ? colors.green : colors.primary) }} />
    </View>
  );
}

export function Stats({ items }: { items: { label: string; value: string | number; hint?: string }[] }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
      {items.map((item) => (
        <View key={item.label} style={[styles.stat, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text kind="heading" size="xl">{String(item.value)}</Text>
          <Text kind="medium" size="sm">{item.label}</Text>
          {item.hint && <Text soft size="xs">{item.hint}</Text>}
        </View>
      ))}
    </View>
  );
}

type RowProps = { title: string; text?: string; icon?: LucideIcon; left?: ReactNode; right?: ReactNode; onPress?: () => void; children?: ReactNode; last?: boolean };
/** One line in a list. */
export function Row({ title, text, icon: Icon, left, right, onPress, children, last }: RowProps) {
  const colors = useColors();
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? "button" : undefined} style={({ pressed }) => [styles.row, !last && { borderBottomWidth: 1, borderColor: colors.border }, pressed && { opacity: 0.6 }]}>
      {left ?? (Icon && <View style={[styles.rowIcon, { backgroundColor: colors.tint }]}><Icon size={19} color={colors.onTint} /></View>)}
      <View style={{ flex: 1, gap: 2 }}>
        <Text kind="bold">{title}</Text>
        {text ? <Text soft size="sm">{text}</Text> : null}
        {children}
      </View>
      {right ?? (onPress && <ChevronRight size={20} color={colors.soft} />)}
    </Pressable>
  );
}

export function Avatar({ name, image, size = 44 }: { name: string; image?: string | null; size?: number }) {
  const colors = useColors();
  if (image) return <Image source={image} style={{ width: size, height: size, borderRadius: size / 2 }} accessibilityLabel={`Photo of ${name}`} />;
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}><Text kind="title" color={colors.onPrimary} size={size > 60 ? "xl" : "sm"}>{initials}</Text></View>;
}

export function Empty({ text, icon: Icon = Inbox, children }: { text: string; icon?: LucideIcon; children?: ReactNode }) {
  const colors = useColors();
  return (
    <View style={[styles.empty, { borderColor: colors.border }]}>
      <Icon size={34} color={colors.soft} />
      <Text soft center>{text}</Text>
      {children}
    </View>
  );
}

/** Shows a spinner, or the problem with a "Try again" button, until the data is here. */
export function Waiting({ error, retry }: { error: { message: string } | null; retry: () => void }) {
  const colors = useColors();
  if (!error) return <View style={{ paddingVertical: 60 }}><ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Loading" /></View>;
  return <Empty icon={CloudOff} text={error.message}><Button label="Try again" onPress={retry} small /></Empty>;
}

type FieldProps = TextInputProps & { label: string; error?: string; hint?: string; tall?: boolean };
export function Field({ label, error, hint, tall, style, ...input }: FieldProps) {
  const colors = useColors();
  return (
    <View style={{ gap: 6 }}>
      <Text kind="bold" size="sm">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.soft}
        multiline={tall}
        textAlignVertical={tall ? "top" : "center"}
        maxFontSizeMultiplier={1.5}
        {...input}
        style={[styles.input, { borderColor: error ? colors.red : colors.border, backgroundColor: colors.card, color: colors.text }, tall && { minHeight: 130, paddingTop: 13 }, style]}
      />
      {error ? <Text size="sm" color={colors.red} accessibilityLiveRegion="polite">{error}</Text> : hint ? <Text size="xs" soft>{hint}</Text> : null}
    </View>
  );
}

/** Pick one of a few choices. */
export function Choices<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; label: string }) {
  const colors = useColors();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="radiogroup" accessibilityLabel={label} contentContainerStyle={{ gap: 8 }} style={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled">
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable key={option.value} onPress={() => onChange(option.value)} accessibilityRole="radio" accessibilityState={{ checked: on }} style={[styles.choice, { backgroundColor: on ? colors.primary : colors.card, borderColor: on ? colors.primary : colors.border }]}>
            <Text kind="bold" size="sm" color={on ? colors.onPrimary : colors.text}>{option.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function Note({ text, tone = "blue" }: { text: string; tone?: Tone }) {
  const [backgroundColor, color] = toneColors(useColors())[tone];
  return <View accessibilityLiveRegion="polite" style={{ backgroundColor, borderRadius: 14, padding: 14 }}><Text size="sm" kind="medium" color={color}>{text}</Text></View>;
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 10, paddingBottom: 4, minHeight: 50 },
  icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  card: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 12 },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  button: { minHeight: 50, borderRadius: 25, borderWidth: 1, paddingHorizontal: 22, flexDirection: "row", gap: 9, alignItems: "center", justifyContent: "center" },
  small: { minHeight: 44, paddingHorizontal: 16 },
  tag: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 3, alignSelf: "flex-start" },
  stat: { flexGrow: 1, flexBasis: "45%", borderRadius: 18, borderWidth: 1, padding: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, minHeight: 56 },
  rowIcon: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", gap: 12, paddingVertical: 38, paddingHorizontal: 22, borderRadius: 20, borderWidth: 1, borderStyle: "dashed" },
  input: { minHeight: 50, borderRadius: 14, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 10, fontSize: 16, fontFamily: font.body },
  choice: { minHeight: 44, paddingHorizontal: 17, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
});
