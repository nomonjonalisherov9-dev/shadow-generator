import { useState, useCallback } from 'react';

export function useHistory(initialPresent, maxHistory = 35) {
  const [state, setState] = useState({
    past: [],
    present: initialPresent,
    future: [],
  });

  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  const set = useCallback(
    (updater) => {
      setState((curr) => {
        const nextPresent = typeof updater === 'function' ? updater(curr.present) : updater;
        if (JSON.stringify(nextPresent) === JSON.stringify(curr.present)) {
          return curr;
        }
        const nextPast = [...curr.past, curr.present].slice(-maxHistory);
        return {
          past: nextPast,
          present: nextPresent,
          future: [],
        };
      });
    },
    [maxHistory]
  );

  const undo = useCallback(() => {
    setState((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      const newPast = curr.past.slice(0, -1);
      return {
        past: newPast,
        present: previous,
        future: [curr.present, ...curr.future].slice(0, maxHistory),
      };
    });
  }, [maxHistory]);

  const redo = useCallback(() => {
    setState((curr) => {
      if (curr.future.length === 0) return curr;
      const next = curr.future[0];
      const newFuture = curr.future.slice(1);
      return {
        past: [...curr.past, curr.present].slice(-maxHistory),
        present: next,
        future: newFuture,
      };
    });
  }, [maxHistory]);

  return {
    state: state.present,
    setState: set,
    undo,
    redo,
    canUndo,
    canRedo,
  };
}
