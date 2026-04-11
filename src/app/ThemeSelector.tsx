import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Palette } from 'lucide-react';
import { APP_THEMES, getThemeDefinition, isAppThemeId } from './themeCatalog';
import { useSettingsStore } from '../stores/settingsStore';

export function ThemeSelector() {
  const themeId = useSettingsStore((state) => state.themeId);
  const setThemeId = useSettingsStore((state) => state.setThemeId);
  const { label } = getThemeDefinition(themeId);

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          aria-label={`主题: ${label}`}
          className="theme-selector ui-pressable"
          type="button"
        >
          <Palette aria-hidden="true" className="theme-selector-icon" size={14} />
          <span className="theme-selector-label">{label}</span>
          <span className="theme-selector-caret" aria-hidden="true">
            ▾
          </span>
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" className="menu-content" sideOffset={6}>
          <DropdownMenu.RadioGroup
            onValueChange={(value) => {
              if (isAppThemeId(value)) {
                setThemeId(value);
              }
            }}
            value={themeId}
          >
            {APP_THEMES.map((theme) => (
              <DropdownMenu.RadioItem
                className="menu-item menu-radio-item"
                key={theme.id}
                value={theme.id}
              >
                {theme.label}
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
