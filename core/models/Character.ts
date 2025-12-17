import { CharacterData } from "../types/session";

export default class Character {
    readonly data: CharacterData;

    constructor(data: CharacterData) {
        this.data = data;
    }

    public export(): CharacterData {
        return this.data;
    }

    public setLocation(location: string) {
        this.data.location = location;
    }

    public hasInventoryItem(itemKey: string): boolean {
        return this.data.inventory.some(({ item }) => {
            return item === itemKey;
        });
    }

    public getInventoryItemIndex(itemKey: string): number | null {
        const index = this.data.inventory.findIndex(({ item }) => {
            return item === itemKey;
        });

        if (index === -1) {
            return null;
        }
        return index;
    }

    public getInventoryItemKeys(): string[] {
        return this.data.inventory.map(({ item }) => item);
    }

    public getInventoryItemQuantity(itemKey: string): number {
        for (const { item, quantity } of this.data.inventory) {
            if (item === itemKey) {
                return quantity;
            }
        }

        return 0;
    }

    public addInventoryItem(itemKey: string, quantity: number = 1): void {
        if (quantity < 1) {
            return;
        }
        const existingIndex = this.getInventoryItemIndex(itemKey);
        if (existingIndex === null) {
            this.data.inventory.push({ item: itemKey, quantity });
            return;
        }

        this.data.inventory[existingIndex].quantity += quantity;
    }

    public removeInventoryItem(itemKey: string, quantity: number = 1): void {
        if (quantity < 1) {
            return;
        }
        const existingIndex = this.getInventoryItemIndex(itemKey);
        if (existingIndex === null) {
            return;
        }

        this.data.inventory[existingIndex].quantity -= quantity;
        if (this.data.inventory[existingIndex].quantity < 1) {
            this.data.inventory.splice(existingIndex, 1);
        }
    }

    public subtractCoins(amount: number) {
        if (amount < 1) {
            return;
        }

        this.data.coin -= amount;
        if (this.data.coin < 0) {
            this.data.coin = 0;
        }
    }

    public addCoins(amount: number) {
        if (amount < 1) {
            return;
        }

        this.data.coin += amount;
    }

    public canAfford(amount: number) {
        return this.data.coin >= amount;
    }
}
