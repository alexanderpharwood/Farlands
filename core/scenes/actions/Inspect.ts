import { ActionScene } from "./Action";

export default class Inspect extends ActionScene {
    name = "Inspect";
    public async render() {
        await this.ui.writeLineAnimated(this.interactable.description);
        await this.ui.continue();
        return this.manager.back();
    }
}
