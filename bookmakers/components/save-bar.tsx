import { useEffect, useRef, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppColors, useAppFont } from '@/store/ThemeContext';

interface SaveBarProps {
  visible: boolean;
  isSaving: boolean;
  onSave: () => void;
  onReset: () => void;
}

export function SaveBar({ visible, isSaving, onSave, onReset }: SaveBarProps) {
  const colors = useAppColors();
  const appFont = useAppFont();

  const slideAnim = useRef(new Animated.Value(0)).current;
  const widthAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: visible ? 1 : 0,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();
  }, [visible, slideAnim]);

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: isSaving ? 0 : 1,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [isSaving, widthAnim]);

  const barWidth = widthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [160, 340],
  });

  const styles = useMemo(() => StyleSheet.create({
    wrapper: {
      position: 'absolute',
      bottom: 100,
      left: 0,
      right: 0,
      alignItems: 'center',
      zIndex: 50,
    },
    bar: {
      backgroundColor: '#0F0F0F',
      borderRadius: 999,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
      elevation: 12,
    },
    savingContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
      paddingVertical: 14,
      gap: 10,
    },
    savingText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '500',
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const }
        : {}),
    },
    fullContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 10,
    },
    leftSide: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    infoText: {
      color: '#D1D5DB',
      fontSize: 13,
      fontWeight: '500',
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const }
        : {}),
    },
    rightSide: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    resetBtn: {
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    resetText: {
      color: '#D1D5DB',
      fontSize: 13,
      fontWeight: '500',
    },
    saveBtn: {
      backgroundColor: colors.accent,
      borderRadius: 999,
      paddingHorizontal: 18,
      paddingVertical: 7,
    },
    saveText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '600',
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const }
        : {}),
    },
  }), [colors, appFont]);

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          transform: [{
            translateY: slideAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [80, 0],
            }),
          }],
          opacity: slideAnim,
        },
      ]}
      pointerEvents={visible ? 'auto' : 'none'}
    >
      <Animated.View style={[styles.bar, { width: barWidth }]}>
        {isSaving ? (
          <View style={styles.savingContent}>
            <ActivityIndicator size="small" color="#9CA3AF" />
            <Text style={styles.savingText}>Sauvegarde</Text>
          </View>
        ) : (
          <View style={styles.fullContent}>
            <View style={styles.leftSide}>
              <MaterialCommunityIcons name="information-outline" size={18} color="#9CA3AF" />
              <Text style={styles.infoText}>Non enregistré</Text>
            </View>
            <View style={styles.rightSide}>
              <Pressable style={styles.resetBtn} onPress={onReset}>
                <Text style={styles.resetText}>Annuler</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={onSave}>
                <Text style={styles.saveText}>Enregistrer</Text>
              </Pressable>
            </View>
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );
}
