export interface DisplayDriver {
    write(content: string): void;
    writeLine(content: string): void;
    setPrompt(content: string): void;
    clearPrompt(): void;
    setInputBuffer(content: string): void;
    setStatusBar(content: string): void;
    line(): void;
    clear(): void;
}

export enum EscapeCodes {
    EnterAlternateBuffer = "\x1b[?1049h",
    ClearScrollbackBuffer = "\x1b[3J",
    ClearVisibleScreen = "\x1b[2J",
    HideCursor = "\x1B[?25l",
    ShowCursor = "\x1B[?25h",
    MoveCursorHome = "\x1b[H",
}
