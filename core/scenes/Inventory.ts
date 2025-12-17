import Scene from "./Scene";
import { Renderable } from "../types/scene";
import { Item } from "../types/items";
import GameManager from "../managers/GameManager";

type InventoryItem = { item: Item; quantity: number };

interface Data {
    weight: number;
    total: number;
    unique: number;
    items: InventoryItem[];
}

export class Inventory extends Scene<Data> implements Renderable {
    title = "Inventory";

    async prepare() {
        const { character } = this.manager.useSession();
        const itemKeys = character.getInventoryItemKeys();
        const items: InventoryItem[] = [];
        let weight = 0;
        let total = 0;
        for (const item of this.manager.data.items.findManyByKeys(itemKeys)) {
            const quantity = character.getInventoryItemQuantity(item.key);
            items.push({ item, quantity });
            weight += item.weight * quantity;
            total += quantity;
        }
        this.initialiseData({ items, weight, total, unique: items.length });
    }

    async render() {
        this.showCharacterHeader();
        this.showTitle();
        this.ui.line();
        this.ui.writeLine(`Unique items: ${this.useData().unique}`);
        this.ui.writeLine(`Total items: ${this.useData().total}`);
        this.ui.writeLine(`Total weight: ${this.ui.weight(this.useData().weight)}`);
        this.ui.writeLine(`Coin: ${this.ui.currency(this.manager.useSession().character.data.coin)}`);
        this.ui.line();
        const options: Record<string, InventoryItem> = {};
        for (const item of this.useData().items) {
            options[`${item.item.name} (x${item.quantity})`] = item;
        }
        const choice = await this.ui.select(options);
        if (choice === null) {
            return this.manager.back();
        }
        this.manager.next(new ItemInformation(this.manager, choice));
    }
}

class ItemInformation extends Scene<Data> implements Renderable {
    item: Item;
    quantity: number;
    constructor(manager: GameManager, item: InventoryItem) {
        super(manager);
        this.item = item.item;
        this.quantity = item.quantity;
        this.setTitle("Inventory > " + item.item.name);
    }
    async render() {
        this.showCharacterHeader();
        this.showTitle();
        this.ui.writeLine("Description: " + this.item.description);
        this.ui.writeLine("Quantity: " + this.quantity);
        this.ui.writeLine("Weight: " + this.ui.weight(this.item.weight));
        this.ui.writeLine("Value: " + this.ui.currency(this.item.value));
        await this.ui.continue();
        return this.manager.back();
    }
}
