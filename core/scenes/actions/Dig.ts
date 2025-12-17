import { ActionScene } from "./Action";
import { Item } from "../../types/items";

interface Data {
    worm: Item;
}

export default class Dig extends ActionScene<Data> {
    name = "Dig";

    async prepare(): Promise<void> {
        const worm = this.manager.data.items.findOneByKey("EARTHWORM");
        this.initialiseData({ worm });
    }

    public async render() {
        if (this.manager.useSession().character.hasInventoryItem("SHOVEL") === false) {
            await this.ui.writeLineAnimated("That may be challenging without a shovel.");
            await this.ui.continue();
            return this.manager.back();
        }

        const { worm } = this.useData();
        await this.ui.writeLineAnimated(`Digging`);
        await this.ui.loading();
        this.ui.clear();
        this.manager.useSession().character.addInventoryItem(worm.key, 3);
        await this.ui.writeLineAnimated(`Collected ${worm.name} (x3).`);
        this.duration += 10;
        await this.ui.continue();
        this.manager.back();
    }
}
