import UIManager from "./UIManager";

export default class Graphics {
    ui: UIManager;

    constructor(ui: UIManager) {
        this.ui = ui;
    }

    public title() {
        const tiles = [
            "·▄▄▄ ▄▄▄· ▄▄▄  ▄▄▌   ▄▄▄·  ▐ ▄ ·▄▄▄▄  .▄▄ ·",
            "▐▄▄·▐█ ▀█ ▀▄ █·██•  ▐█ ▀█ •█▌▐███▪ ██ ▐█ ▀.",
            "██▪ ▄█▀▀█ ▐▀▀▄ ██▪  ▄█▀▀█ ▐█▐▐▌▐█· ▐█▌▄▀▀▀█▄",
            "██▌.▐█ ▪▐▌▐█•█▌▐█▌▐▌▐█ ▪▐▌██▐█▌██. ██ ▐█▄▪▐█",
            "▀▀▀  ▀  ▀ .▀  ▀.▀▀▀  ▀  ▀ ▀▀ █▪▀▀▀▀▀•  ▀▀▀▀",
        ];

        for (const tile of tiles) {
            this.ui.writeLine(tile);
        }
    }
}
