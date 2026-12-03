// A ready-made "Play" button for any AMRsense screen. It opens the game screen.
import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useNavigation, type NavigationProp, type ParamListBase } from '@react-navigation/native';
import type { AmrGameParams } from './AmrGameScreen';

export type PlayAmrGameButtonProps = AmrGameParams & {
  /** Screen name used when registering AmrGameScreen. Default: 'AmrGame'. */
  routeName?: string;
  title?: string;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
};

export default function PlayAmrGameButton({
  routeName = 'AmrGame',
  title = 'Play AMR Snake & Ladder',
  subtitle = 'Play, learn and stop AMR',
  language,
  playerName,
  userId,
  style
}: PlayAmrGameButtonProps) {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={() => navigation.navigate(routeName, { language, playerName, userId })}
      style={({ pressed }) => [styles.btn, pressed && styles.pressed, style]}
    >
      <View style={styles.icon}>
        <Text style={styles.iconText}>🎲</Text>
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#12855f',
    borderWidth: 1,
    borderColor: '#e8c867',
    shadowColor: '#0a5a40',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  icon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#fff6dc', alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 26 },
  texts: { flex: 1 },
  title: { color: '#fff', fontSize: 16, fontWeight: '800' },
  subtitle: { color: '#d9f2e6', fontSize: 13, marginTop: 2 },
  chevron: { color: '#fff', fontSize: 28, fontWeight: '700', marginTop: -2 }
});
