import { InteractableKey } from "../../types/interactables";
import { ActionScene } from "./Action";
import { Item } from "../../types/items";

type Data = {
    item: {
        item: Item;
        quantity: number;
        cut: boolean;
    };
};

export default class Gather extends ActionScene<Data> {
    name = "Gather";

    async prepare(): Promise<void> {
        const itemsConfig = [
            { interactable: InteractableKey.LongGrass, item: "BUNCH_GRASS", quantity: 5, cut: true },
            { interactable: InteractableKey.Nettle, item: "NETTLE_LEAF", quantity: 5, cut: true },
            { interactable: InteractableKey.Mint, item: "MINT_LEAF", quantity: 5, cut: true },
            { interactable: InteractableKey.Sorrel, item: "SORREL_LEAF", quantity: 10, cut: true },
            { interactable: InteractableKey.LeafLitter, item: "LEAF_LITTER", quantity: 10, cut: false },
            { interactable: InteractableKey.AppleTree, item: "APPLE", quantity: 2, cut: false },
        ];
        const item = itemsConfig.find(({ interactable }) => interactable === this.interactable.key) ?? null;
        if (item === null) {
            throw new Error("Invalid interactable passed to Gather action: " + this.interactable.key);
        }
        this.initialiseData({
            item: {
                item: this.manager.data.items.findOneByKey(item.item),
                quantity: item.quantity,
                cut: item.cut,
            },
        });
    }

    public async render() {
        const { item } = this.useData();
        await this.ui.writeLineAnimated(`Gathering ${item.item.name}`);
        await this.ui.loading();
        let quantity = item.quantity;
        if (item.cut) {
            if (this.manager.useSession().character.hasInventoryItem("KNIFE")) {
                quantity += quantity;
            } else {
                this.ui.clear();
                await this.ui.writeLineAnimated("A knife would make this process quicker and more efficient.");
                this.ui.clear();
                await this.ui.loading();
            }
        }
        this.ui.clear();
        this.manager.useSession().character.addInventoryItem(item.item.key, quantity);
        await this.ui.writeLineAnimated(`Collected ${item.item.name} (x${quantity}).`);
        this.duration += 5;
        await this.ui.continue();
        this.manager.back();
    }
}
