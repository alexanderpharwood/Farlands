import { Item, ItemCategory } from "../../types/items";
import { ActionScene } from "./Action";

type InventoryItem = { item: Item; quantity: number };

export default class SawLogs extends ActionScene<{ items: InventoryItem[] }> {
    name = "Saw logs";
    async prepare() {
        const availableItems: InventoryItem[] = [];
        const items = this.manager.data.items.find({
            key: { $in: ["HARDWOOD_LOG"] }, // Can add more here like softwood as we add more trees
        });
        console.log(items);
        for (const item of items) {
            const quantity = this.session.character.getInventoryItemQuantity(item.key);
            console.log(quantity);
            if (quantity === 0) {
                continue;
            }
            availableItems.push({ item, quantity });
        }
        this.initialiseData({ items: availableItems });
    }

    public async render() {
        this.duration += 10;
        const options: Record<string, InventoryItem> = {};
        for (const item of this.useData().items) {
            options[`${item.item.name} (x${item.quantity})`] = item;
        }
        const choice = await this.ui.select(options);
        if (choice === null) {
            return this.manager.back();
        }
        this.ui.clear();
        this.ui.writeLine("Cutting: " + choice.item.name);
        this.ui.writeLine("Total available: " + choice.quantity);
        this.ui.writeLine("How many would you like to cut?");
        const quantity = await this.ui.getInputNumber();
        if (quantity < 1) {
            return;
        }

        if (choice.quantity < quantity) {
            this.ui.clear();
            await this.ui.writeLineAnimated(`You've not enough items available (max ${choice.quantity})`);
            await this.ui.continue();
            return;
        }

        this.ui.clear();
        this.session.character.removeInventoryItem(choice.item.key, quantity);
        // One log produces three planks
        const plankQuantity = 3 * quantity;
        this.session.character.addInventoryItem("HARDWOOD_PLANK", plankQuantity);
        await this.ui.loading();
        await this.ui.writeLineAnimated(`Cut ${choice.item.name} (x${quantity}) into ${plankQuantity} planks.`);
        await this.ui.continue();
        this.manager.back();
    }
}
