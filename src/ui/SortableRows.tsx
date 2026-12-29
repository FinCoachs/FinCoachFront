import { type ReactNode, useEffect, useState } from 'react';
import { type GestureResponderEvent, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { PressProps } from './Press';

type Props<T> = {
  items: T[];
  keyOf: (item: T) => string;
  /** Les propriétés reçues vont sur la zone d'appui de la ligne. */
  renderItem: (item: T, press: Partial<PressProps>) => ReactNode;
  onMove: (from: number, to: number) => void;
  /** La page ne doit pas défiler pendant qu'une ligne se déplace. */
  onDragging: (dragging: boolean) => void;
};

type Drag = {
  from: number;
  startY: number;
  dy: number;
  /** Le doigt a bougé : la liste suit le geste à la place de la ligne. */
  following: boolean;
};

const HOLD_MS = 200;
const ACTIONS = [
  { name: 'monter', label: 'Monter' },
  { name: 'descendre', label: 'Descendre' },
];

/** Lignes de même hauteur que l'on maintient puis glisse pour changer l'ordre. */
export const SortableRows = <T,>({ items, keyOf, renderItem, onMove, onDragging }: Props<T>) => {
  const { colors } = useTheme();
  const [height, setHeight] = useState(72);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragging = drag !== null;

  useEffect(() => onDragging(dragging), [dragging, onDragging]);

  const clamp = (index: number) => Math.max(0, Math.min(items.length - 1, index));
  const target = drag ? clamp(drag.from + Math.round(drag.dy / height)) : -1;

  const start = (from: number, e: GestureResponderEvent) =>
    setDrag({ from, startY: e.nativeEvent.pageY, dy: 0, following: false });

  const drop = () => {
    if (drag && target !== drag.from) onMove(drag.from, target);
    setDrag(null);
  };

  const shiftOf = (index: number) => {
    if (!drag) return 0;
    if (index === drag.from) return drag.dy;
    if (index > drag.from && index <= target) return -height;
    if (index < drag.from && index >= target) return height;
    return 0;
  };

  return (
    <View
      onMoveShouldSetResponderCapture={() => {
        // Noté dès la demande : selon la plateforme, la ligne est relâchée avant ou après la prise du geste
        if (dragging) setDrag((prev) => prev && { ...prev, following: true });
        return dragging;
      }}
      onResponderMove={(e) => {
        const { pageY } = e.nativeEvent;
        setDrag((prev) => prev && { ...prev, dy: pageY - prev.startY });
      }}
      onResponderTerminationRequest={() => false}
      onResponderRelease={drop}
      onResponderTerminate={() => setDrag(null)}
    >
      {items.map((item, i) => {
        const held = drag?.from === i;
        return (
          <View
            key={keyOf(item)}
            onLayout={i === 0 ? (e) => setHeight(e.nativeEvent.layout.height) : undefined}
            style={[
              { transform: [{ translateY: shiftOf(i) }] },
              i > 0 && { borderTopWidth: 1, borderTopColor: dragging ? 'transparent' : colors.surfaceHigh },
              held && {
                zIndex: 1,
                marginHorizontal: -8,
                paddingHorizontal: 8,
                backgroundColor: colors.surfaceHigh,
                borderRadius: RADIUS.field,
                boxShadow: colors.barShadow,
              },
            ]}
          >
            {renderItem(item, {
              delayLongPress: HOLD_MS,
              onLongPress: (e) => start(i, e),
              // Relâchée sans avoir bougé ; sinon la liste a déjà pris le geste
              onPressOut: () => setDrag((prev) => (prev?.following ? prev : null)),
              accessibilityActions: ACTIONS,
              onAccessibilityAction: ({ nativeEvent }) => {
                const to = clamp(nativeEvent.actionName === 'monter' ? i - 1 : i + 1);
                if (to !== i) onMove(i, to);
              },
            })}
          </View>
        );
      })}
    </View>
  );
};
