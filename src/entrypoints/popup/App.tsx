import { useId, type CSSProperties, type ReactNode } from 'react';
import { BUNDLED_FONTS, findBundledFont, type FontCategory, type FontRef } from '../../core/fonts';
import { resolve } from '../../core/resolve';
import { DEFAULT_SETTINGS, TEXT_SCALE, type Settings } from '../../core/settings';
import { colorToHex } from '../../core/color';
import { fitScene } from '../../core/scene';
import { GRAIN_LEVELS, grainLevel, themeColors, type Theme, type ThemeFonts, type ThemeVariant } from '../../core/theme';
import { PLATFORMS } from '../../platforms/registry';
import { findTheme, THEMES } from '../../themes';
import { useSettings } from './use-settings';

const REPO_URL = 'https://github.com/boranfurkan/chatwear';
const VERSION = browser.runtime.getManifest?.().version ?? '';

function greeting(hour = new Date().getHours()): string {
  if (hour < 5) return 'Up late';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const FONT_SLOTS: { slot: keyof ThemeFonts; label: string; category: FontCategory }[] = [
  { slot: 'ui', label: 'Interface', category: 'sans' },
  { slot: 'reply', label: 'Replies', category: 'sans' },
  { slot: 'display', label: 'Headings', category: 'serif' },
  { slot: 'mono', label: 'Code', category: 'mono' },
];

const CATEGORY_LABEL: Record<FontCategory, string> = { sans: 'Sans serif', serif: 'Serif', mono: 'Monospace' };

export function App() {
  const [settings, update] = useSettings();
  if (!settings) return null;

  const theme = findTheme(settings.themeId);
  const variantId = settings.variants[theme.id] ?? theme.variants?.[0]?.id;
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => update((s) => ({ ...s, [key]: value }));
  const scene = settings.scene && theme.customScene ? settings.scene : null;
  const customAccent =
    settings.accent !== null && !theme.accents.some((a) => a.color.toLowerCase() === settings.accent?.toLowerCase());

  return (
    <main className="screen" data-off={!settings.enabled || undefined}>
      <header className="top">
        <div className="brand">
          <span className="brand-name">CHATWEAR</span>
          <span className="brand-tag">themes for AI chats</span>
        </div>
        <Switch
          label={settings.enabled ? 'On' : 'Off'}
          checked={settings.enabled}
          onChange={(enabled) => set('enabled', enabled)}
        />
      </header>

      <Preview settings={settings} />

      <Section title="Sites">
        <div className="chips">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="chip"
              aria-pressed={settings.platforms[p.id]}
              onClick={() => update((s) => ({ ...s, platforms: { ...s.platforms, [p.id]: !s.platforms[p.id] } }))}
            >
              <span className="dot" aria-hidden="true" />
              {p.name}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Theme">
        {THEMES.length > 1 && (
          <div className="chips">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className="chip"
                aria-pressed={t.id === theme.id}
                onClick={() => set('themeId', t.id)}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}
        <p className="theme-line">
          <span className="theme-name">{theme.name}</span>
          <span className="theme-by">by {theme.author}</span>
        </p>
        {theme.variants && (
          <div className="colours">
            {groupVariants(theme.variants).map(([group, variants]) => (
              <div key={group} className="colour-group" role="group" aria-label={group || 'Colour'}>
                {group && <h3 className="sublabel">{group}</h3>}
                <div className="swatches">
                  {variants.map((v) => {
                    const colors = themeColors(theme, v.id);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        aria-pressed={!scene && v.id === variantId}
                        className="swatch"
                        style={{ '--swatch': colors.bg, '--swatch-accent': colors.accent } as CSSProperties}
                        onClick={() =>
                          update((s) => ({ ...s, scene: null, variants: { ...s.variants, [theme.id]: v.id } }))
                        }
                      >
                        <span className="swatch-color" aria-hidden="true" />
                        <span className="swatch-name">{v.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {theme.customScene && (
              <CustomScene theme={theme} scene={scene} variantId={variantId} onPick={(hex) => set('scene', hex)} />
            )}
          </div>
        )}
      </Section>

      <Section title="Accent">
        <div className="accents" role="group" aria-label="Accent colour">
          <button
            type="button"
            aria-pressed={settings.accent === null}
            className="accent accent-theme"
            onClick={() => set('accent', null)}
            title="The colour's own accent"
          >
            Auto
          </button>
          {theme.accents.map(({ name, color }) => (
            <button
              key={color}
              type="button"
              aria-pressed={settings.accent?.toLowerCase() === color.toLowerCase()}
              aria-label={name}
              title={name}
              className="accent"
              style={{ '--accent': color } as CSSProperties}
              onClick={() => set('accent', color)}
            />
          ))}
          <label
            className="accent accent-custom"
            title="Pick any colour"
            data-active={customAccent || undefined}
            style={customAccent ? ({ '--accent': settings.accent } as CSSProperties) : undefined}
          >
            <input
              type="color"
              value={settings.accent ?? themeColors(theme, variantId).accent}
              onChange={(e) => set('accent', e.target.value)}
              aria-label="Custom accent colour"
            />
          </label>
        </div>
      </Section>

      <Section title="Type">
        <div className="fields">
          {FONT_SLOTS.map(({ slot, label, category }) => (
            <FontField
              key={slot}
              label={label}
              category={category}
              value={settings.fonts[slot]}
              themeFont={theme.fonts[slot]}
              onChange={(ref) => update((s) => ({ ...s, fonts: { ...s.fonts, [slot]: ref } }))}
            />
          ))}
        </div>
        <Range
          label="Reply size"
          min={TEXT_SCALE.min}
          max={TEXT_SCALE.max}
          step={TEXT_SCALE.step}
          value={settings.textScale}
          format={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => set('textScale', v)}
        />
      </Section>

      <Section title="Details">
        <Range
          label="Grain"
          min={0}
          max={1}
          step={1 / GRAIN_LEVELS}
          value={settings.grain ?? theme.effects.grain}
          format={(v) => (grainLevel(v) === 0 ? 'Off' : `${grainLevel(v)} of ${GRAIN_LEVELS}`)}
          onChange={(v) => set('grain', v)}
        />
        <Range
          label="Screen frame"
          min={0}
          max={14}
          step={1}
          value={settings.frame ?? theme.effects.frame}
          format={(v) => (v === 0 ? 'Off' : `${v}px`)}
          onChange={(v) => set('frame', v)}
        />
        <Toggle
          label="Sticker outlines"
          hint="Ink borders and hard shadows on your messages and the composer"
          checked={settings.stickers ?? theme.effects.stickers}
          onChange={(v) => set('stickers', v)}
        />
        <Toggle
          label="Display type"
          hint="Greetings and reply headings in the heading font, section labels in small caps"
          checked={settings.displayHeadings ?? theme.effects.displayHeadings}
          onChange={(v) => set('displayHeadings', v)}
        />
      </Section>

      <footer className="bottom">
        <button
          type="button"
          className="link-button"
          onClick={() => update((s) => ({ ...DEFAULT_SETTINGS, enabled: s.enabled, platforms: s.platforms }))}
        >
          Reset customisations
        </button>
        <span className="bottom-end">
          {VERSION && <span className="version">v{VERSION}</span>}
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        </span>
      </footer>
    </main>
  );
}

/** Variants in the order the theme lists them, gathered under their group names. */
function groupVariants(variants: ThemeVariant[]): [string, ThemeVariant[]][] {
  const groups = new Map<string, ThemeVariant[]>();
  for (const v of variants) groups.set(v.group ?? '', [...(groups.get(v.group ?? '') ?? []), v]);
  return [...groups];
}

/** Any page colour: shows the colour actually used, which may be deeper than the one picked. */
function CustomScene({
  theme,
  scene,
  variantId,
  onPick,
}: {
  theme: Theme;
  scene: string | null;
  variantId: string | undefined;
  onPick: (hex: string) => void;
}) {
  const fitted = scene ? fitScene(theme, scene) : null;
  const current = scene ?? colorToHex(themeColors(theme, variantId).bg) ?? '#3b3363';
  return (
    <div className="custom-scene">
      <label
        className="swatch-color swatch-custom"
        data-active={fitted ? '' : undefined}
        style={
          fitted ? ({ '--swatch': fitted.colors.bg, '--swatch-accent': fitted.colors.accent } as CSSProperties) : undefined
        }
      >
        <input type="color" value={current} onChange={(e) => onPick(e.target.value)} aria-label="Pick a page colour" />
      </label>
      <span className="custom-text">
        <span className="swatch-name">Your colour</span>
        <span className="hint">
          {fitted?.adjusted ? 'Deepened a little, so text stays easy to read' : 'Any colour; text stays easy to read'}
        </span>
      </span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2 className="label">{title}</h2>
      {children}
    </section>
  );
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="switch" onClick={() => onChange(!checked)}>
      <span className="switch-track" aria-hidden="true">
        <span className="switch-thumb" />
      </span>
      {label}
    </button>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="toggle" onClick={() => onChange(!checked)}>
      <span className="toggle-text">
        <span className="toggle-label">{label}</span>
        <span className="hint">{hint}</span>
      </span>
      <span className="switch-track" aria-hidden="true">
        <span className="switch-thumb" />
      </span>
    </button>
  );
}

function Range({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="range">
      <label htmlFor={id} className="range-label">
        {label}
      </label>
      <output htmlFor={id} className="range-value">
        {format(value)}
      </output>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function FontField({
  label,
  category,
  value,
  themeFont,
  onChange,
}: {
  label: string;
  category: FontCategory;
  value: FontRef;
  themeFont: FontRef;
  onChange: (ref: FontRef) => void;
}) {
  const id = useId();
  const isLocal = value.startsWith('local:');
  const themeName = findBundledFont(themeFont)?.name ?? (themeFont === 'platform' ? 'site font' : themeFont);
  // The slot's own kind of font first: monospace fonts lead the code menu.
  const groups = (['sans', 'serif', 'mono'] as FontCategory[]).sort((a, b) =>
    a === category ? -1 : b === category ? 1 : 0,
  );

  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <select
        id={id}
        value={isLocal ? 'local:' : value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="theme">Theme: {themeName}</option>
        <option value="platform">The site's own font</option>
        {groups.map((group) => (
          <optgroup key={group} label={CATEGORY_LABEL[group]}>
            {BUNDLED_FONTS.filter((f) => f.category === group).map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </optgroup>
        ))}
        <option value="local:">A font on this computer…</option>
      </select>
      {isLocal && (
        <input
          className="text-input"
          placeholder="Font name, e.g. SF Pro Text"
          aria-label={`${label}: installed font name`}
          defaultValue={value.slice('local:'.length)}
          onChange={(e) => onChange(`local:${e.target.value}`)}
          autoFocus
        />
      )}
    </div>
  );
}

/** A small chat drawn with the same tokens the sites get, so changes show before you switch tabs. */
function Preview({ settings }: { settings: Settings }) {
  const resolved = resolve({ ...settings, enabled: true, platforms: { ...settings.platforms, claude: true } }, 'claude');
  const attrs = Object.fromEntries(
    Object.entries(resolved.attrs)
      .filter(([, v]) => v !== null)
      .map(([k, v]) => [k.replace('data-chatwear', 'data-pv'), v]),
  );
  const style = {
    ...resolved.vars,
    '--pv-grain': resolved.grain ? `url(/textures/grain-${resolved.grain}.png)` : 'none',
  } as CSSProperties;
  return (
    <div className="preview" style={style} {...attrs} aria-hidden="true">
      <div className="pv-screen">
        <p className="pv-greeting">{greeting()}</p>
        <div className="pv-user">What makes a theme feel hand-made?</div>
        <div className="pv-reply">
          <p className="pv-heading">Small, deliberate choices</p>
          <p>
            Type with character, colour with intent, and an outline drawn in <code>#111</code> ink.
          </p>
        </div>
        <div className="pv-composer">
          <span>Reply…</span>
          <span className="pv-send">↑</span>
        </div>
      </div>
    </div>
  );
}
