import Graphics from "./Graphics";
import { DisplayDriver } from "../types/display";
import { AudioDriver } from "../types/audio";

type CharacterSet = Set<string>;

enum NonCharacterKeys {
    Enter = "Enter",
    BackSpace = "Backspace",
    Escape = "\u001b",
}

export default class UIManager {
    private driver: DisplayDriver;
    public audio: AudioDriver;
    private resolveKey: ((key: string) => void) | null = null;
    private resolveLine: ((value: string) => void) | null = null;
    private lineBuffer: string = "";
    private allowedPrintableCharacters = {
        all: new Set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("")),
        alpha: new Set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")),
        numberic: new Set("0123456789".split("")),
    };
    private lineBufferAllowed: Set<string> = this.allowedPrintableCharacters.all;

    constructor(driver: DisplayDriver, audio: AudioDriver) {
        this.driver = driver;
        this.audio = audio;
    }

    public sendInput(key: string) {
        if (this.resolveKey !== null) {
            return this.resolveKey(key);
        }

        if (this.resolveLine !== null) {
            return this.handleLineInput(key);
        }
    }

    private handleLineInput(key: string) {
        if (this.resolveLine === null) {
            return;
        }

        if (key === NonCharacterKeys.Enter) {
            const final = this.lineBuffer;
            if (final.length === 0) {
                return;
            }
            this.lineBuffer = "";
            this.driver.setInputBuffer(this.lineBuffer);

            const resolve = this.resolveLine;
            this.resolveLine = null;
            return resolve(final);
        }

        // BACKSPACE
        if (key === NonCharacterKeys.BackSpace) {
            if (this.lineBuffer.length > 0) {
                this.lineBuffer = this.lineBuffer.slice(0, -1);
                this.driver.setInputBuffer(this.lineBuffer);
            }
            return;
        }

        // Allowed printable characters
        if (this.lineBufferAllowed.has(key) === true) {
            this.lineBuffer += key;
            this.driver.setInputBuffer(this.lineBuffer);
        }
    }

    private setPrintableCharacters(set: CharacterSet) {
        this.lineBufferAllowed = set;
    }

    public setStatusBar(value: string) {
        this.driver.setStatusBar(value);
    }

    private async readLine(): Promise<string> {
        this.lineBuffer = "";
        this.driver.setInputBuffer(this.lineBuffer);

        return new Promise((resolve) => {
            this.resolveLine = resolve;
        });
    }

    public async onKey(waitFor?: string | string[]): Promise<string> {
        return new Promise<string>((resolve) => {
            this.resolveKey = (key: string) => {
                if (waitFor === undefined) {
                    this.resolveKey = null;
                    return resolve(key);
                }

                if (typeof waitFor === "string" && key === waitFor) {
                    this.resolveKey = null;
                    return resolve(key);
                }

                if (Array.isArray(waitFor) && waitFor.includes(key)) {
                    this.resolveKey = null;
                    return resolve(key);
                }
            };
        });
    }

    public async onEnter(): Promise<void> {
        await this.onKey(NonCharacterKeys.Enter);
        this.audio.play("click");
    }

    public write(value: string) {
        this.driver.write(value);
    }

    public line(number: number = 1) {
        for (let i = 0; i < number; i++) {
            this.driver.line();
        }
    }

    public writeLine(value: string) {
        this.driver.writeLine(value);
    }

    public writeLines(lines: string[]) {
        for (const line of lines) {
            this.writeLine(line);
        }
    }

    async continue() {
        this.driver.setPrompt("Press enter");
        await this.onEnter();
        this.audio.play("click");
        this.driver.clearPrompt();
    }

    public clear() {
        this.driver.clear();
    }

    public async writeAnimated(value: string) {
        const characters = value.split("");
        for (const character of characters) {
            await this.wait(0.05);
            this.write(character);
        }
        await this.wait(1);
    }

    public async writeLineAnimated(value: string) {
        await this.writeAnimated(value);
        this.line();
    }

    public async narrative(lines: string[]) {
        for (const line of lines) {
            await this.writeLineAnimated(line);
            this.line();
            await this.wait(1);
        }
    }

    public async getInputText(): Promise<string> {
        this.setPrintableCharacters(this.allowedPrintableCharacters.all);
        this.driver.setPrompt(">");
        const response = await this.readLine();
        this.audio.play("click");
        this.driver.clearPrompt();
        return response.trim();
    }

    public async getInputNumber(): Promise<number> {
        this.setPrintableCharacters(this.allowedPrintableCharacters.numberic);
        this.driver.setPrompt(">");
        const response = await this.readLine();
        this.audio.play("click");
        this.driver.clearPrompt();
        this.setPrintableCharacters(this.allowedPrintableCharacters.all);
        return Number(response);
    }

    public async confirm(): Promise<boolean> {
        this.driver.setPrompt("(Y) / N");
        while (true) {
            const confirmed = await this.onKey(["y", "n", "Y", "N", NonCharacterKeys.Enter]);
            if (confirmed === NonCharacterKeys.Enter || confirmed === "y" || confirmed === "Y") {
                this.driver.clearPrompt();
                this.audio.play("click");
                return true;
            }
            if (confirmed === "n" || confirmed === "N") {
                this.driver.clearPrompt();
                this.audio.play("click");
                return false;
            }
        }
    }

    public async select<T>(options: Record<string, T>): Promise<T | null>;
    public async select<T>(options: Record<string, T>, required: true): Promise<T>;
    public async select<T>(options: Record<string, T>, required?: true): Promise<T | null> {
        const keys = Object.keys(options);
        if (keys.length === 0) {
            this.writeLine("There's nothing to show here");
            await this.continue();
            this.audio.play("click");
            return null;
        }
        const indexToKey = new Map<string, string>();

        keys.forEach((key, i) => {
            indexToKey.set(String(i + 1), key);
            const num = i + 1;
            this.writeLine(`${num}) ${key}`);
        });

        this.driver.setPrompt("Select an option");
        while (true) {
            const input = await this.onKey(Array.from([...indexToKey.keys(), NonCharacterKeys.BackSpace]));
            if (required !== true && input === NonCharacterKeys.BackSpace) {
                this.driver.clearPrompt();
                this.audio.play("click");
                return null;
            }

            const mappedKey = indexToKey.get(input);
            if (mappedKey !== undefined) {
                this.driver.clearPrompt();
                this.audio.play("click");
                return options[mappedKey];
            }
        }
    }

    public wait(duration: number) {
        return new Promise((resolve) => {
            setTimeout(resolve, duration * 1000);
        });
    }

    public async loading(duration: number = 3) {
        for (let i = 0; i < duration; i++) {
            await this.wait(0.5);
            this.write(".");
            await this.wait(0.5);
        }
        this.line();
    }

    public currency(amount: number): string {
        return `C̅${amount.toFixed(0)}`;
    }

    public weight(weight: number): string {
        if (weight < 1) {
            return `${(weight * 1000).toFixed(0)}g`;
        }
        return `${weight.toFixed(2)}kg`;
    }

    public temperature(amount: number): string {
        return `${amount}°`;
    }

    public get graphics() {
        return new Graphics(this);
    }
}
