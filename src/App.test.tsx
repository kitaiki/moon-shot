import { act, fireEvent, render, within } from '@testing-library/react';
import App from './App';

function mockBrowserLocale(languages: string[], language = languages[0] ?? 'en-US') {
  Object.defineProperty(window.navigator, 'languages', {
    configurable: true,
    value: languages,
  });
  Object.defineProperty(window.navigator, 'language', {
    configurable: true,
    value: language,
  });
}

describe('App', () => {
  let fullscreenElement: Element | null;
  let requestFullscreenMock: ReturnType<typeof vi.fn>;
  let exitFullscreenMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    window.localStorage.clear();
    mockBrowserLocale(['en-US'], 'en-US');
    window.history.replaceState(
      {},
      '',
      '/?start=2026-04-02&end=2026-04-17&date=2026-04-02',
    );

    fullscreenElement = null;
    requestFullscreenMock = vi.fn().mockImplementation(function (this: Element) {
      fullscreenElement = this;
      document.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    });
    exitFullscreenMock = vi.fn().mockImplementation(() => {
      fullscreenElement = null;
      document.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    });

    Object.defineProperty(document, 'fullscreenEnabled', {
      configurable: true,
      value: true,
    });
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      get: () => fullscreenElement,
    });
    Object.defineProperty(document, 'exitFullscreen', {
      configurable: true,
      value: exitFullscreenMock,
    });
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      configurable: true,
      value: requestFullscreenMock,
    });
  });

  it('loads the requested range from the URL using the default English locale', () => {
    const view = render(<App />);

    expect(view.getByText('2026.04.02 ~ 2026.04.17')).toBeInTheDocument();
    expect(view.getByRole('button', { name: 'View orbit' })).toBeInTheDocument();
    expect(view.getByText('Illumination')).toBeInTheDocument();
    expect(view.getByText('100%')).toBeInTheDocument();
    expect(view.getByText('Phase')).toBeInTheDocument();
    expect(view.getByText('Full Moon')).toBeInTheDocument();
    expect(view.getByText('Timezone')).toBeInTheDocument();
    expect(view.getByText('GMT')).toBeInTheDocument();
    expect(view.getByLabelText('Speed')).toHaveValue('0.0625');
    expect(view.getByLabelText('Playback progress')).toBeInTheDocument();
    expect(view.getByRole('button', { name: 'Language' })).toHaveTextContent('EN');
    expect(view.getByRole('button', { name: 'Enter fullscreen' })).toBeInTheDocument();
  });

  it('falls back to English for unsupported browser languages', () => {
    mockBrowserLocale(['fr-FR'], 'fr-FR');

    const view = render(<App />);

    expect(view.getByRole('button', { name: 'Language' })).toHaveTextContent('EN');
    expect(view.getByText('Illumination')).toBeInTheDocument();
  });

  it('updates the URL when the range changes', () => {
    const view = render(<App />);
    fireEvent.click(view.getByRole('button', { name: 'Open period datepicker' }));
    fireEvent.click(view.getByRole('gridcell', { name: '2026-04-02' }));
    fireEvent.click(view.getByRole('gridcell', { name: '2026-04-20' }));
    fireEvent.click(view.getByRole('button', { name: 'Apply' }));

    expect(window.location.search).toContain('start=2026-04-02');
    expect(window.location.search).toContain('end=2026-04-20');
    expect(window.location.search).toContain('date=2026-04-02');
  });

  it('translates the main UI when the language changes and persists the selection', () => {
    const view = render(<App />);

    fireEvent.click(view.getByRole('button', { name: 'Language' }));
    fireEvent.click(view.getByRole('option', { name: /한국어/ }));

    expect(view.getByRole('button', { name: '위치 보기' })).toBeInTheDocument();
    expect(view.getByText('조도')).toBeInTheDocument();
    expect(view.getByText('보름달')).toBeInTheDocument();
    expect(view.getByRole('button', { name: '언어' })).toHaveTextContent('KO');
    expect(window.localStorage.getItem('moon-phase-locale')).toBe('ko');
  });

  it('restores the locale from localStorage on rerender', () => {
    window.localStorage.setItem('moon-phase-locale', 'ja');

    const view = render(<App />);

    expect(view.getByRole('button', { name: '言語' })).toHaveTextContent('JA');
    expect(view.getByText('照度')).toBeInTheDocument();
    expect(view.getByText('満月')).toBeInTheDocument();
  });

  it('toggles the orbital position popover', () => {
    const view = render(<App />);

    fireEvent.click(view.getByRole('button', { name: 'View orbit' }));

    expect(view.getByRole('dialog', { name: 'Sun Earth Moon position popover' })).toBeInTheDocument();
    expect(view.getByText('Sun')).toBeInTheDocument();
    expect(view.getByText('Earth')).toBeInTheDocument();
    expect(view.getByText('Moon')).toBeInTheDocument();
    expect(
      view.getByRole('img', { name: 'Area showing the 3D moon shape for the selected date' }),
    ).toBeInTheDocument();

    fireEvent.click(
      within(view.getByRole('dialog', { name: 'Sun Earth Moon position popover' })).getByRole(
        'button',
        {
          name: 'Close orbit view',
        },
      ),
    );

    expect(
      view.queryByRole('dialog', { name: 'Sun Earth Moon position popover' }),
    ).not.toBeInTheDocument();
  });

  it('enters and exits fullscreen for the whole player card', async () => {
    const view = render(<App />);

    await act(async () => {
      fireEvent.click(view.getByRole('button', { name: 'Enter fullscreen' }));
    });

    expect(requestFullscreenMock).toHaveBeenCalledTimes(1);
    expect(view.getByRole('button', { name: 'Exit fullscreen' })).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(view.getByRole('button', { name: 'Exit fullscreen' }));
    });

    expect(exitFullscreenMock).toHaveBeenCalledTimes(1);
    expect(view.getByRole('button', { name: 'Enter fullscreen' })).toBeInTheDocument();
  });

  it('keeps the orbit popover open on outside click and closes only with the x button', () => {
    const view = render(<App />);

    fireEvent.click(view.getByRole('button', { name: 'View orbit' }));
    fireEvent.mouseDown(document.body);

    expect(view.getByRole('dialog', { name: 'Sun Earth Moon position popover' })).toBeInTheDocument();

    fireEvent.click(
      within(view.getByRole('dialog', { name: 'Sun Earth Moon position popover' })).getByRole(
        'button',
        {
          name: 'Close orbit view',
        },
      ),
    );

    expect(
      view.queryByRole('dialog', { name: 'Sun Earth Moon position popover' }),
    ).not.toBeInTheDocument();
  });

  it('plays the moon animation across the selected range', async () => {
    vi.useFakeTimers();
    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((callback: FrameRequestCallback) => {
        return window.setTimeout(() => callback(performance.now()), 16);
      });
    const cancelSpy = vi
      .spyOn(window, 'cancelAnimationFrame')
      .mockImplementation((id: number) => window.clearTimeout(id));

    const view = render(<App />);
    await act(async () => {
      fireEvent.change(view.getByLabelText('Speed'), { target: { value: '0.25' } });
      fireEvent.click(view.getByRole('button', { name: 'Play animation' }));
      await vi.advanceTimersByTimeAsync(60000);
    });

    expect(view.getByTestId('current-date')).toHaveTextContent('2026.04.17 GMT');
    expect(view.getByTestId('timeline-slider')).toHaveValue('100');

    rafSpy.mockRestore();
    cancelSpy.mockRestore();
    vi.useRealTimers();
  }, 10000);

  it('scrubs to a selected point in the range and pauses playback', () => {
    const view = render(<App />);
    fireEvent.click(view.getByRole('button', { name: 'View orbit' }));
    const slider = view.getByLabelText('Playback progress');

    fireEvent.change(slider, { target: { value: '50' } });

    expect(view.getByTestId('current-date')).not.toHaveTextContent('2026.04.02 GMT');
    expect(view.getByTestId('orbit-mini-map')).not.toHaveAttribute(
      'data-observation-time',
      String(Date.UTC(2026, 3, 2, 12, 0, 0)),
    );
    expect(view.getByRole('button', { name: 'Play animation' })).toBeInTheDocument();
    expect(window.location.search).not.toContain('date=2026-04-02');
  });

  it('restarts from the beginning after playback completes', async () => {
    vi.useFakeTimers();
    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((callback: FrameRequestCallback) => {
        return window.setTimeout(() => callback(performance.now()), 16);
      });
    const cancelSpy = vi
      .spyOn(window, 'cancelAnimationFrame')
      .mockImplementation((id: number) => window.clearTimeout(id));

    const view = render(<App />);
    await act(async () => {
      fireEvent.change(view.getByLabelText('Speed'), { target: { value: '0.25' } });
      fireEvent.click(view.getByRole('button', { name: 'Play animation' }));
      await vi.advanceTimersByTimeAsync(60000);
    });

    expect(view.getByTestId('current-date')).toHaveTextContent('2026.04.17 GMT');

    await act(async () => {
      fireEvent.click(view.getByRole('button', { name: 'Play animation' }));
      await vi.advanceTimersByTimeAsync(50);
    });

    expect(view.getByTestId('current-date')).toHaveTextContent('2026.04.02 GMT');

    rafSpy.mockRestore();
    cancelSpy.mockRestore();
    vi.useRealTimers();
  }, 10000);

  it('resumes from the paused point when playback is paused mid-way', async () => {
    vi.useFakeTimers();
    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((callback: FrameRequestCallback) => {
        return window.setTimeout(() => callback(performance.now()), 16);
      });
    const cancelSpy = vi
      .spyOn(window, 'cancelAnimationFrame')
      .mockImplementation((id: number) => window.clearTimeout(id));

    const view = render(<App />);
    await act(async () => {
      fireEvent.change(view.getByLabelText('Speed'), { target: { value: '0.25' } });
      fireEvent.click(view.getByRole('button', { name: 'Play animation' }));
      await vi.advanceTimersByTimeAsync(2000);
    });

    const pausedDate = view.getByTestId('current-date').textContent;

    await act(async () => {
      fireEvent.click(view.getByRole('button', { name: 'Pause animation' }));
    });

    await act(async () => {
      fireEvent.click(view.getByRole('button', { name: 'Play animation' }));
      await vi.advanceTimersByTimeAsync(5000);
    });

    expect(view.getByTestId('current-date').textContent).not.toBe('2026.04.02 GMT');
    expect(view.getByTestId('current-date').textContent).not.toBe(pausedDate);

    rafSpy.mockRestore();
    cancelSpy.mockRestore();
    vi.useRealTimers();
  }, 10000);

  it('stops and resets playback to the first frame', async () => {
    vi.useFakeTimers();
    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((callback: FrameRequestCallback) => {
        return window.setTimeout(() => callback(performance.now()), 16);
      });
    const cancelSpy = vi
      .spyOn(window, 'cancelAnimationFrame')
      .mockImplementation((id: number) => window.clearTimeout(id));

    const view = render(<App />);
    fireEvent.click(view.getByRole('button', { name: 'View orbit' }));
    await act(async () => {
      fireEvent.click(view.getByRole('button', { name: 'Play animation' }));
      await vi.advanceTimersByTimeAsync(2000);
    });

    await act(async () => {
      fireEvent.click(view.getByRole('button', { name: 'Stop playback' }));
    });

    expect(view.getByTestId('current-date')).toHaveTextContent('2026.04.02 GMT');
    expect(view.getByTestId('timeline-slider')).toHaveValue('0');
    expect(view.getByTestId('orbit-mini-map')).toHaveAttribute(
      'data-observation-time',
      String(Date.UTC(2026, 3, 2, 12, 0, 0)),
    );

    rafSpy.mockRestore();
    cancelSpy.mockRestore();
    vi.useRealTimers();
  }, 10000);

  it('updates playback speed without changing the url shape', () => {
    const view = render(<App />);
    const speedSelect = view.getByLabelText('Speed');

    fireEvent.change(speedSelect, { target: { value: '0.125' } });

    expect(speedSelect).toHaveValue('0.125');
    expect(window.location.search).not.toContain('tz=');
    expect(view.getByTestId('current-date')).toHaveTextContent('GMT');
  });

  it('renders attribution links', () => {
    const view = render(<App />);

    const nasaLink = view.getByRole('link', { name: 'NASA SVS CGI Moon Kit' });
    const usgsLink = view.getByRole('link', { name: 'LOLA/USGS' });

    expect(nasaLink).toHaveAttribute('href', 'https://svs.gsfc.nasa.gov/4720/');
    expect(usgsLink).toHaveAttribute(
      'href',
      'https://www.usgs.gov/centers/astrogeology-science-center/science/lunar-orbiter-laser-altimeter-lola-topographic-data',
    );
  });
});
