import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Text from '../components/AppText';
import { useI18n } from '../i18n/I18nContext';
import { useTheme } from '../theme/ThemeContext';
import type { Palette } from '../theme/colors';
import { enableReminders } from '../lib/reminders';

/** Onboarding step: explain the reminders, then ask the system for notification permission. */
export default function NotifyScreen({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  const { colors } = useTheme();
  const { t, rtl } = useI18n();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [busy, setBusy] = useState(false);
  const dir = { writingDirection: rtl ? 'rtl' : 'ltr' } as const;

  const allow = async () => {
    setBusy(true);
    await enableReminders().catch(() => false);
    setBusy(false);
    onDone();
  };

  const items = [
    { icon: '🌙', title: t('notify.evening'), sub: t('notify.eveningSub') },
    { icon: '🌱', title: t('notify.garden'), sub: t('notify.gardenSub') },
  ];

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={() => {}}>
      <View style={[styles.screen, { paddingTop: insets.top + 24, direction: rtl ? 'rtl' : 'ltr' }]}>
        <View style={styles.body}>
          <Text style={styles.bell}>🔔</Text>
          <Text style={[styles.title, dir]}>{t('notify.title')}</Text>
          <Text style={[styles.sub, dir]}>{t('notify.sub')}</Text>
          <View style={styles.card}>
            {items.map((it, i) => (
              <View key={it.title} style={[styles.item, { flexDirection: rtl ? 'row-reverse' : 'row' }, i > 0 && styles.border]}>
                <Text style={styles.icon}>{it.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemTitle, dir, { textAlign: rtl ? 'right' : 'left' }]}>{it.title}</Text>
                  <Text style={[styles.itemSub, dir, { textAlign: rtl ? 'right' : 'left' }]}>{it.sub}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <Pressable onPress={allow} disabled={busy} style={[styles.btn, busy && { opacity: 0.5 }]}>
            <Text style={styles.btnText}>{t('notify.allow')}</Text>
          </Pressable>
          <Pressable onPress={onDone} disabled={busy} hitSlop={8} style={styles.skip}>
            <Text style={styles.skipText}>{t('notify.later')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  bell: { fontSize: 54, textAlign: 'center' },
  title: { fontSize: 26, fontWeight: '700', color: colors.accent, textAlign: 'center', marginTop: 12 },
  sub: { fontSize: 15, lineHeight: 23, color: colors.textMuted, textAlign: 'center', marginTop: 8, marginBottom: 22 },
  card: { backgroundColor: colors.card, borderRadius: 18, borderWidth: 1, borderColor: colors.paleGreen, overflow: 'hidden' },
  item: { alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  border: { borderTopWidth: 1, borderTopColor: colors.paleGreen },
  icon: { fontSize: 26 },
  itemTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  itemSub: { fontSize: 13, lineHeight: 19, color: colors.textMuted, marginTop: 2 },
  footer: { paddingHorizontal: 18, paddingTop: 12, alignItems: 'center' },
  btn: { alignSelf: 'stretch', backgroundColor: colors.accent, borderRadius: 999, paddingVertical: 16, alignItems: 'center' },
  btnText: { color: colors.onAccent, fontWeight: '700', fontSize: 17 },
  skip: { paddingVertical: 12 },
  skipText: { color: colors.textMuted, fontSize: 14 },
});
