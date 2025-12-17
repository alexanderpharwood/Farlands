import { Item, ItemCategory } from "../../types/items";
import { ActionScene } from "./Action";

type InventoryItem = { item: Item; quantity: number };

export default class Deposit extends ActionScene<{ items: InventoryItem[] }> {
    name = "Deposit";
    async prepare() {
        const availableItems: InventoryItem[] = [];
        const items = this.manager.data.items.find({
            key: { $in: this.session.character.getInventoryItemKeys() },
            category: { $eq: ItemCategory.Plant },
        });
        for (const item of items) {
            const quantity = this.session.character.getInventoryItemQuantity(item.key);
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
        this.ui.writeLine("Depositing: " + choice.item.name);
        this.ui.writeLine("Total available: " + choice.quantity);
        this.ui.writeLine("How many would you like to deposit?");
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
        const coinReward = quantity * 2;
        this.session.character.addCoins(coinReward);
        await this.ui.writeLineAnimated(
            `Deposited ${choice.item.name} (x${quantity}). Received ${this.ui.currency(coinReward)} as a reward.`
        );
        await this.ui.continue();
        await this.prepare();
    }
}
