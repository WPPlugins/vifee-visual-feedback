interface TabItem {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: TabItem[];
  active: string;
  onSelect(id: string): void;
  ariaLabel: string;
}

/**
 * WAI-ARIA tabs strip with automatic activation: arrow keys move focus and
 * selection together, wrapping at both ends; Home/End jump to the first and
 * last tab. Only the selected tab is in the page tab order (roving tabindex).
 */
export function Tabs({ tabs, active, onSelect, ariaLabel }: TabsProps): JSX.Element {
  const { useRef } = window.wp.element;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activate = (index: number) => {
    const tab = tabs[index];
    if (!tab) return;
    onSelect(tab.id);
    tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (event: { key: string; preventDefault(): void }, index: number) => {
    if (tabs.length === 0) return;
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    activate(next);
  };

  return (
    <div className="vifee-tabs" role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          ref={(el) => {
            tabRefs.current[index] = el;
          }}
          aria-selected={tab.id === active}
          tabIndex={tab.id === active ? 0 : -1}
          className={tab.id === active ? 'vifee-tabs__tab vifee-tabs__tab--active' : 'vifee-tabs__tab'}
          onClick={() => activate(index)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
