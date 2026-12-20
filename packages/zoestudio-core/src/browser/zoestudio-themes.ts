import { injectable } from '@theia/core/shared/inversify';
import { Theme } from '@theia/core/lib/common/theme';
import { MonacoThemeRegistry } from '@theia/monaco/lib/browser/textmate/monaco-theme-registry';

export const ZOESTUDIO_DARK: Theme = { id: 'zoestudio-dark', type: 'dark', label: 'ZoeStudio Dark', editorTheme: 'zoestudio-dark' };
export const ZOESTUDIO_LIGHT: Theme = { id: 'zoestudio-light', type: 'light', label: 'ZoeStudio Light', editorTheme: 'zoestudio-light' };

/** Brand colors, plus the in-between shades derived from them. */
interface Palette {
    background: string;
    surface: string;
    raised: string;
    hover: string;
    border: string;
    text: string;
    muted: string;
    link: string;
    /** Small highlights such as the active icon. */
    highlight: string;
    /** Buttons and selection. */
    accent: string;
    accentHover: string;
    selection: string;
    inactiveSelection: string;
    shadow: string;
}

const DARK: Palette = {
    background: '#090B24',
    surface: '#0D1030',
    raised: '#12163A',
    hover: '#1A1F4A',
    border: '#242A57',
    text: '#F5F7FF',
    muted: '#A3A9CF',
    link: '#4DA6FF',
    highlight: '#00E5F5',
    accent: '#635BFF',
    accentHover: '#524AE6',
    selection: '#635BFF59',
    inactiveSelection: '#635BFF33',
    shadow: '#00000080'
};

const LIGHT: Palette = {
    background: '#FFFFFF',
    surface: '#F5F7FF',
    raised: '#FFFFFF',
    hover: '#E9EDFF',
    border: '#DADFF5',
    text: '#090B24',
    muted: '#545B85',
    link: '#0B62C4',
    highlight: '#635BFF',
    accent: '#635BFF',
    accentHover: '#524AE6',
    selection: '#635BFF33',
    inactiveSelection: '#635BFF1F',
    shadow: '#090B2426'
};

const WHITE = '#FFFFFF';
const TRANSPARENT = '#00000000';

/** Maps the palette to the standard VS Code / Theia color ids. */
const toThemeColors = (p: Palette): Record<string, string> => ({
    'foreground': p.text,
    'descriptionForeground': p.muted,
    'icon.foreground': p.muted,
    'focusBorder': p.accent,
    'selection.background': p.selection,
    'widget.shadow': p.shadow,
    'sash.hoverBorder': p.accent,
    'scrollbarSlider.background': `${p.muted}40`,
    'scrollbarSlider.hoverBackground': `${p.muted}66`,
    'scrollbarSlider.activeBackground': `${p.muted}80`,
    'progressBar.background': p.accent,
    'textLink.foreground': p.link,
    'textLink.activeForeground': p.link,
    'badge.background': p.accent,
    'badge.foreground': WHITE,

    'button.background': p.accent,
    'button.foreground': WHITE,
    'button.hoverBackground': p.accentHover,
    'secondaryButton.background': p.hover,
    'secondaryButton.foreground': p.text,
    'secondaryButton.hoverBackground': p.border,

    'input.background': p.raised,
    'input.foreground': p.text,
    'input.border': p.border,
    'input.placeholderForeground': p.muted,
    'dropdown.background': p.raised,
    'dropdown.foreground': p.text,
    'dropdown.border': p.border,
    'dropdown.listBackground': p.raised,
    'checkbox.background': p.raised,
    'checkbox.border': p.border,
    'settings.headerForeground': p.text,

    'titleBar.activeBackground': p.surface,
    'titleBar.activeForeground': p.text,
    'titleBar.inactiveBackground': p.surface,
    'titleBar.inactiveForeground': p.muted,
    'titleBar.border': p.border,
    'menubar.selectionBackground': p.hover,
    'menubar.selectionForeground': p.text,
    'menu.background': p.raised,
    'menu.foreground': p.text,
    'menu.border': p.border,
    'menu.selectionBackground': p.selection,
    'menu.selectionForeground': p.text,
    'menu.separatorBackground': p.border,

    'activityBar.background': p.surface,
    'activityBar.foreground': p.highlight,
    'activityBar.inactiveForeground': p.muted,
    'activityBar.activeBackground': p.hover,
    'activityBar.activeBorder': p.highlight,
    'activityBar.border': p.border,
    'activityBarBadge.background': p.accent,
    'activityBarBadge.foreground': WHITE,
    'sideBar.background': p.surface,
    'sideBar.foreground': p.text,
    'sideBar.border': p.border,
    'sideBarTitle.foreground': p.muted,
    'sideBarSectionHeader.background': p.surface,
    'sideBarSectionHeader.foreground': p.text,
    'sideBarSectionHeader.border': p.border,

    'list.hoverBackground': p.hover,
    'list.hoverForeground': p.text,
    'list.activeSelectionBackground': p.selection,
    'list.activeSelectionForeground': p.text,
    'list.inactiveSelectionBackground': p.inactiveSelection,
    'list.inactiveSelectionForeground': p.text,
    'list.focusBackground': p.selection,
    'list.focusForeground': p.text,
    'list.highlightForeground': p.link,
    'list.focusHighlightForeground': p.link,

    'editorGroup.border': p.border,
    'editorGroupHeader.tabsBackground': p.surface,
    'editorGroupHeader.tabsBorder': p.border,
    'tab.activeBackground': p.background,
    'tab.activeForeground': p.text,
    'tab.unfocusedActiveBackground': p.background,
    'tab.unfocusedActiveForeground': p.text,
    'tab.inactiveBackground': p.surface,
    'tab.inactiveForeground': p.muted,
    'tab.unfocusedInactiveForeground': p.muted,
    'tab.hoverBackground': p.hover,
    'tab.border': p.border,
    'breadcrumb.background': p.background,
    'breadcrumb.foreground': p.muted,
    'breadcrumb.focusForeground': p.text,
    'breadcrumb.activeSelectionForeground': p.text,

    'editor.background': p.background,
    'editor.foreground': p.text,
    'editor.selectionBackground': p.selection,
    'editor.inactiveSelectionBackground': p.inactiveSelection,
    'editor.lineHighlightBackground': p.surface,
    'editor.lineHighlightBorder': TRANSPARENT,
    'editorCursor.foreground': p.highlight,
    'editorLineNumber.foreground': p.muted,
    'editorLineNumber.activeForeground': p.text,
    'editorIndentGuide.background1': p.border,
    'editorIndentGuide.activeBackground1': p.muted,
    'editorWidget.background': p.raised,
    'editorWidget.foreground': p.text,
    'editorWidget.border': p.border,
    'editorHoverWidget.background': p.raised,
    'editorHoverWidget.foreground': p.text,
    'editorHoverWidget.border': p.border,
    'editorSuggestWidget.background': p.raised,
    'editorSuggestWidget.foreground': p.text,
    'editorSuggestWidget.border': p.border,
    'editorSuggestWidget.selectedBackground': p.selection,
    'editorSuggestWidget.selectedForeground': p.text,

    'quickInput.background': p.raised,
    'quickInput.foreground': p.text,
    'quickInputList.focusBackground': p.selection,
    'quickInputList.focusForeground': p.text,
    'pickerGroup.border': p.border,
    'pickerGroup.foreground': p.link,
    'keybindingLabel.background': p.hover,
    'keybindingLabel.foreground': p.text,
    'keybindingLabel.border': p.border,
    'keybindingLabel.bottomBorder': p.border,

    'panel.background': p.background,
    'panel.border': p.border,
    'panelTitle.activeBorder': p.highlight,
    'panelTitle.activeForeground': p.text,
    'panelTitle.inactiveForeground': p.muted,
    'terminal.background': p.background,
    'terminal.foreground': p.text,
    'terminalCursor.foreground': p.highlight,
    'notifications.background': p.raised,
    'notifications.foreground': p.text,
    'notifications.border': p.border,

    'statusBar.background': p.surface,
    'statusBar.foreground': p.muted,
    'statusBar.border': p.border,
    'statusBar.noFolderBackground': p.surface,
    'statusBar.noFolderForeground': p.muted,
    'statusBar.noFolderBorder': p.border,
    'statusBarItem.hoverBackground': p.hover,
    'statusBarItem.hoverForeground': p.text,
    'statusBarItem.prominentBackground': p.hover,
    'statusBarItem.prominentForeground': p.text
});

/** Registers the ZoeStudio themes alongside the built-in ones, which supply the syntax highlighting. */
@injectable()
export class ZoeStudioThemeRegistry extends MonacoThemeRegistry {

    override initializeDefaultThemes(): void {
        super.initializeDefaultThemes();
        this.registerBrandTheme(ZOESTUDIO_DARK.id, 'dark-theia', 'vs-dark', DARK);
        this.registerBrandTheme(ZOESTUDIO_LIGHT.id, 'light-theia', 'vs', LIGHT);
    }

    protected registerBrandTheme(id: string, parentId: string, base: 'vs' | 'vs-dark', palette: Palette): void {
        const parent = this.getThemeData(parentId);
        this.register({
            tokenColors: parent?.settings,
            colors: { ...parent?.colors, ...toThemeColors(palette) }
        }, undefined, id, base);
    }
}
