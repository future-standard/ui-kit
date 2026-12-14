/**
 * Waiting for the page to catch up. This is the one part of recording a story that depends on
 * what draws it: here, React. The vanilla kit has a file of the same name with its own answer.
 */
import { act } from 'react';

/** Do something to the page and wait until React has drawn the result. */
export const settle = async (action: () => void | Promise<void>): Promise<void> => {
  const testing = (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT;
  if (testing && typeof act === 'function') {
    await act(async () => {
      await action();
    });
  } else {
    await action();
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
};
