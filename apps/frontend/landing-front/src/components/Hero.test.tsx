import { afterEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Hero from './Hero';

afterEach(() => vi.restoreAllMocks());

it('pauses and restarts the tour, naming what the button will do', () => {
  // jsdom plays no media: stand in for the element's own state and events.
  let paused = true;
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(() => paused);
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    paused = false;
    fireEvent.play(this);
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    paused = true;
    fireEvent.pause(this);
  });
  render(<Hero appUrl="https://app.example.test" />);

  fireEvent.click(screen.getByRole('button', { name: 'Play tour video' }));
  fireEvent.click(screen.getByRole('button', { name: 'Pause tour video' }));

  expect(paused).toBe(true);
  expect(screen.getByRole('button', { name: 'Play tour video' })).toBeInTheDocument();
});
