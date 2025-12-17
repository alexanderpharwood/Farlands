import { DisplayDriver } from "../core/types/display";

type InputHandler = (input: string) => void;

export default class Driver implements DisplayDriver {
    private inputHandler: InputHandler;
    private output: HTMLElement;
    private prompt: HTMLElement;
    private input: HTMLElement;
    private statusBar: HTMLElement;
    private log: string[] = [];

    constructor(inputHandler: InputHandler) {
        this.inputHandler = inputHandler;
        const output = document.getElementById("log");
        const prompt = document.getElementById("prompt");
        const input = document.getElementById("input");
        const statusBar = document.getElementById("header");

        if (output === null || prompt === null || input === null || statusBar === null) {
            throw new Error("Missing output (#log-area) and prompt (#prompt-char) HTML elements");
        }

        this.output = output;
        this.prompt = prompt;
        this.input = input;
        this.statusBar = statusBar;

        window.addEventListener("keydown", (event) => {
            event.preventDefault();
            if (
                event.ctrlKey ||
                event.altKey ||
                event.metaKey ||
                (event.key.length > 1 && !["Enter", "Backspace", "Escape", " "].includes(event.key))
            ) {
                return;
            }

            this.inputHandler(event.key);
        });
    }

    scroll() {
        this.output.scrollTop = this.output.scrollHeight;
    }

    print() {
        this.output.innerHTML = "";
        for (const line of this.log) {
            const paragraph = document.createElement("p");
            paragraph.textContent = line;
            this.output.append(paragraph);
        }
        this.scroll();
    }

    setPrompt(value: string) {
        this.prompt.innerText = value;
    }

    clearPrompt() {
        this.prompt.innerText = "";
    }

    setInputBuffer(value: string) {
        this.input.innerText = value;
    }

    setStatusBar(value: string) {
        this.statusBar.innerText = value;
    }

    clear() {
        this.log = [];
        this.print();
    }

    line() {
        this.writeLine("");
    }

    writeLine(value: string) {
        this.log.push(value);
        this.print();
    }

    write(value: string) {
        if (this.log.length === 0) {
            this.log.push("");
        }

        this.log[this.log.length - 1] += value;
        this.print();
    }
}
