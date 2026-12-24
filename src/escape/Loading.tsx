import { Component, createElement, lazy, useState, type ComponentProps, type ComponentType, type ReactNode } from 'react';

class LoadError extends Error {}

/** An episode in a file of its own. `fetch` brings the file ahead of the visit: an episode that is
 * already here is drawn at once, without its placeholder first. A file that did not arrive is marked,
 * so that a mistake in drawing it stays an error like any other. */
export function lazyScreen<T extends ComponentType<any>>(loader: () => Promise<{ default: T }>) {
  type P = ComponentProps<T>;
  let here: T | null = null;
  const fetch = async () => {
    const module = await loader();
    here = module.default;
    return module;
  };
  const Later = lazy(async () => {
    try { return await fetch(); }
    catch (cause) { throw new LoadError('화면을 불러오지 못했어요.', { cause }); }
  });
  // Chosen once per visit: swapping one for the other would start the episode over.
  const Screen = (props: P) => {
    const [chosen] = useState<{ it: ComponentType<P> }>(() => ({ it: (here ?? Later) as ComponentType<P> }));
    return createElement(chosen.it, props);
  };
  return Object.assign(Screen, { fetch });
}

/** After a new release the old files are gone, and the browser keeps a download that failed.
 * Only loading the page again finds the new ones. */
export class LoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(error: unknown) {
    if (!(error instanceof LoadError)) throw error;
    return { failed: true };
  }
  render() {
    return this.state.failed
      ? <div role="alert" className="eg-error">화면을 불러오지 못했어요.<button onClick={() => location.reload()}>다시 시도</button></div>
      : this.props.children;
  }
}
