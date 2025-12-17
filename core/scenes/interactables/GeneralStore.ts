import { InteractableScene } from "./Interactable";
import { InteractableActionVerb } from "../../types/interactables";
import { Item } from "../../types/items";
import { ActionScene } from "../actions/Action";

type InventoryItem = { item: Item; quantity: number };

export class GeneralStore extends InteractableScene<{ forSale: Item[]; toSell: InventoryItem[] }> {
    async prepare() {
        this.setAction(InteractableActionVerb.Buy, new Buy(this.manager, this.location, this.interactable));
        this.setAction(InteractableActionVerb.Sell, new Sell(this.manager, this.location, this.interactable));
    }
}

class Buy extends ActionScene<{ items: Item[] }> {
    name = "Buy";
    duration = 10;

    async prepare(): Promise<void> {
        const items = this.manager.data.items.findManyByKeys(["KNIFE", "AXE", "SHOVEL", "FISHING_ROD"]);
        this.initialiseData({
            items,
        });
    }

    public async render() {
        super.render();
        this.ui.writeLine("Coin: " + this.ui.currency(this.session.character.data.coin));
        const options: Record<string, Item> = {};
        for (const item of this.useData().items) {
            options[`${item.name} ${this.ui.currency(item.value)}`] = item;
        }
        const choice = await this.ui.select(options);
        if (choice === null) {
            return this.manager.back();
        }

        this.ui.clear();
        this.ui.writeLine("Buying: " + choice.name);
        this.ui.writeLine("Price: " + this.ui.currency(choice.value));
        this.ui.writeLine("How many?");
        const quantity = await this.ui.getInputNumber();
        if (quantity < 1) {
            return;
        }
        const total = quantity * choice.value;

        if (this.session.character.canAfford(total) === false) {
            this.ui.clear();
            await this.ui.writeLineAnimated(`You've not enough coin.`);
            await this.ui.continue();
            return;
        }

        this.ui.clear();
        this.session.character.subtractCoins(total);
        this.session.character.addInventoryItem(choice.key, quantity);
        await this.ui.writeLineAnimated(`Bought ${choice.name} (x${quantity}) for a total of ${this.ui.currency(total)}.`);
        await this.prepare();
        await this.ui.continue();
    }
}

class Sell extends ActionScene<{ items: InventoryItem[] }> {
    name = "Sell";
    duration = 10;

    async prepare(): Promise<void> {
        const items: { item: Item; quantity: number }[] = [];
        for (const item of this.manager.data.items.findManyByKeys(this.session.character.getInventoryItemKeys())) {
            const quantity = this.session.character.getInventoryItemQuantity(item.key);
            items.push({ item, quantity });
        }
        this.initialiseData({
            items,
        });
    }

    public async render() {
        super.render();
        const options: Record<string, InventoryItem> = {};
        for (const item of this.useData().items) {
            options[`${item.item.name} ${this.ui.currency(item.item.value)} (x${item.quantity})`] = item;
        }
        const choice = await this.ui.select(options);
        if (choice === null) {
            return this.manager.back();
        }

        this.ui.clear();
        this.ui.writeLine("Selling: " + choice.item.name);
        this.ui.writeLine("Total available: " + choice.quantity);
        this.ui.writeLine("How many would you like to sell?");
        const quantity = await this.ui.getInputNumber();
        if (quantity < 1) {
            return;
        }
        if (choice.quantity < quantity) {
            this.ui.clear();
            await this.ui.writeLineAnimated(`You've not enough items available (max ${choice.quantity}).`);
            await this.ui.continue();
            return;
        }

        this.ui.clear();
        this.session.character.removeInventoryItem(choice.item.key, quantity);
        const price = quantity * choice.item.value;
        this.session.character.addCoins(price);
        await this.ui.writeLineAnimated(`Sold ${choice.item.name} (x${quantity}) for a total of ${this.ui.currency(price)}.`);
        await this.ui.continue();
        await this.prepare();
    }
}
