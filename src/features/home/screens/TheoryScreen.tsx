import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';

import { ActivityRef } from '@/domain/experience';
import { moduleById, ModuleId } from '@/domain/lessons';
import { ConfirmDialog, Header } from '@/shared/design-system';
import { recordActivity } from '@/shared/experience';
import { useBackGesture, useScreenRouter } from '@/shared/navigation';
import { controls, motion, spacing, useTheme } from '@/shared/theme';
import { useActivityLog } from '@/shared/usage';

import { TheoryPager } from '../components/theory/TheoryPager';
import { THEORY_PAGES } from '../components/theory/theoryPages';
import { TooltipHost } from '../components/theory/TooltipHost';
import { useRevealScroll } from '@/shared/scroll';
import { useLessonProgressStore } from '@/shared/lesson-progress';

/**
 * La teoría de un módulo: unas pocas hojas que se pasan con ← y →. Nada obliga
 * a hacer algo antes de seguir; el check de la última hoja da la teoría por
 * leída (el labio del módulo se vuelve dorado en el Home) y vuelve a la ruta.
 *
 * El gesto de "atrás" del sistema pasa a la hoja anterior, como la flecha ←;
 * solo en la primera pregunta si se quiere salir. La flecha de la cabecera
 * pregunta siempre, esté en la hoja que esté.
 */
export function TheoryScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const params = useLocalSearchParams<{ module?: string }>();
  const module = moduleById(params.module);

  if (module === undefined || THEORY_PAGES[module.id].length === 0) {
    // Enlace viejo o escrito a mano, o un módulo sin teoría todavía: solo
    // queda volver a la ruta.
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <Header title="Teoría" onBack={() => router.back()} />
      </View>
    );
  }
  return <TheorySheets moduleId={module.id} title={module.title} />;
}

interface TheorySheetsProps {
  moduleId: ModuleId;
  title: string;
}

function TheorySheets({ moduleId, title }: TheorySheetsProps) {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const completeTheory = useLessonProgressStore((state) => state.completeTheory);
  const activity: ActivityRef = { type: 'theory', module: moduleId };
  const log = useActivityLog({ ref: activity, total: 0, seed: 0, isReview: false });
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState<'next' | 'previous'>('next');
  const [leaving, setLeaving] = useState(false);
  // Un globo abierto bajo el borde de la pantalla se trae a la vista.
  const { scrollRef, onScrollLayout, onScroll, reveal } = useRevealScroll(
    CONTENT_PADDING_TOP,
    page,
  );

  const go = (target: number) => {
    setDirection(target > page ? 'next' : 'previous');
    setPage(target);
  };
  // El gesto de "atrás" pasa la hoja hacia atrás; en la primera, pregunta.
  const leave = useBackGesture(
    useCallback(() => {
      if (page === 0) {
        setLeaving(true);
        return;
      }
      setDirection('previous');
      setPage(page - 1);
    }, [page]),
  );

  const pages = THEORY_PAGES[moduleId];
  const Page = pages[page];
  const finish = () => {
    completeTheory(moduleId);
    const { id, durationMs } = log.finish();
    recordActivity(activity, { total: 0, correct: 0, close: 0, corrected: 0, durationMs }, id);
    leave(() => router.back());
  };
  // La hoja nueva entra por el lado hacia el que se avanza.
  const entering = (direction === 'next' ? FadeInRight : FadeInLeft).duration(motion.enter);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title={title} onBack={() => setLeaving(true)} />

      {/* La `key` vuelve cada hoja a su inicio (scroll arriba, sin globos abiertos). */}
      <ScrollView
        key={page}
        ref={scrollRef}
        onLayout={onScrollLayout}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.scroll}
        contentContainerStyle={styles.content}
      >
        <TooltipHost onReveal={reveal}>
          <Animated.View entering={entering}>
            <Page />
          </Animated.View>
        </TooltipHost>
      </ScrollView>

      <TheoryPager
        page={page}
        total={pages.length}
        onPrevious={() => go(page - 1)}
        onNext={() => go(page + 1)}
        onFinish={finish}
      />

      <ConfirmDialog
        visible={leaving}
        title="¿Salir del módulo?"
        message="Volverás a la ruta. La teoría seguirá aquí cuando quieras retomarla."
        confirmLabel="Salir"
        cancelLabel="Seguir"
        onConfirm={() => {
          setLeaving(false);
          leave(() => router.back());
        }}
        onCancel={() => setLeaving(false)}
      />
    </View>
  );
}

const CONTENT_PADDING_TOP = spacing.lg;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: controls.pathMaxWidth,
    alignSelf: 'center',
    padding: spacing.md,
    paddingTop: CONTENT_PADDING_TOP,
    paddingBottom: spacing.xl,
  },
});
