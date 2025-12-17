import Scene from "./Scene";
import { Renderable } from "../types/scene";

export class Fatal extends Scene implements Renderable {
    async render() {
        this.ui.clear();
        this.ui.writeLine("Something has broken. Sorry about that.");
        await this.ui.continue();
        this.manager.goToRoot();
    }
}
