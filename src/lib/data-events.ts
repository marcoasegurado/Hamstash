type Listener = () => void;

/**
 * A tiny change signal for user data.
 *
 * Screens keep their own copy of the rows they show, so a write made on one
 * screen (adding a transaction) has to tell the others (Home, History) to
 * reload. Navigation focus events are not reliable enough for this — a modal
 * presented over the tabs does not always blur the screen underneath — so the
 * mutation itself announces the change instead.
 */
let version = 0;
const listeners = new Set<Listener>();

/** Call after any insert, update or delete that other screens display. */
export function notifyDataChanged(): void {
  version += 1;
  for (const listener of listeners) listener();
}

export function subscribeToDataChanges(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDataVersion(): number {
  return version;
}
