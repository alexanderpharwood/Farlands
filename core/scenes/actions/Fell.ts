import GameManager from "../../managers/GameManager";
import { Interactable, InteractableKey } from "../../types/interactables";
import { Location } from "../../types/geography";
import { ActionScene } from "./Action";
import { Item } from "../../types/items";

type Data = {
    item: {
        item: Item;
        quantity: number;
    };
};

export default class Fell extends ActionScene<Data> {
    name = "Fell";
    itemsMap = [{ interactable: InteractableKey.OakTree, item: "HARDWOOD_LOG", quantity: 5 }];

    async prepare(): Promise<void> {
        const item = this.itemsMap.find(({ interactable }) => interactable === this.interactable.key) ?? null;
        if (item === null) {
            throw new Error("Invalid interactable passed to Fell action: " + this.interactable.key);
        }
        this.initialiseData({
            item: {
                item: this.manager.data.items.findOneByKey(item.item),
                quantity: item.quantity,
            },
        });
    }

    public async render() {
        if (this.manager.useSession().character.hasInventoryItem("AXE") === false) {
            await this.ui.writeLineAnimated("That's a tall order without an axe handy.");
            await this.ui.continue();
            return this.manager.back();
        }

        const { item } = this.useData();

        await this.ui.writeLineAnimated(`Felling ${this.interactable.name}`);
        await this.ui.loading();
        this.ui.clear();
        const quantity = 5;
        this.manager.useSession().character.addInventoryItem(item.item.key, quantity);
        await this.ui.writeLineAnimated(`Collected ${item.item.name} (x${quantity}).`);
        this.duration += 60;
        await this.ui.continue();
        return this.manager.back();
    }
}
