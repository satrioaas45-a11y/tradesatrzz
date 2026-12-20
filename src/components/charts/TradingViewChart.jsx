import { useEffect, useRef } from 'react';
import { useSettingsStore } from '@/store/settingsStore';

const SCRIPT_URL = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';

export default function TradingViewChart({ symbol }) {
  const container = useRef(null);
  const theme = useSettingsStore((state) => state.theme);
  const timezone = useSettingsStore((state) => state.timezone);

  useEffect(() => {
    const element = container.current;
    if (!element) return undefined;
    element.innerHTML = '';

    const resolvedZone =
      timezone === 'auto' ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'Etc/UTC' : timezone;

    // Delayed slightly: if the component is torn down right away (dev mode / quick theme switch),
    // the script is never added, so there is no error.
    const timer = setTimeout(() => {
      const widget = document.createElement('div');
      widget.className = 'tradingview-widget-container__widget';
      widget.style.height = '100%';
      widget.style.width = '100%';

      const script = document.createElement('script');
      script.src = SCRIPT_URL;
      script.async = true;
      script.innerHTML = JSON.stringify({
        autosize: true,
        symbol,
        interval: '60',
        timezone: resolvedZone,
        theme,
        style: '1',
        locale: 'en',
        backgroundColor: theme === 'dark' ? '#0B101D' : '#FFFFFF',
        hide_side_toolbar: false,
        allow_symbol_change: true,
        withdateranges: true,
        calendar: false,
        support_host: 'https://www.tradingview.com',
      });

      element.append(widget, script);
    }, 150);

    return () => {
      clearTimeout(timer);
      element.innerHTML = '';
    };
  }, [symbol, theme, timezone]);

  return <div ref={container} className="tradingview-widget-container h-full w-full" />;
}