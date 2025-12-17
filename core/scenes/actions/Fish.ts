import GameManager from "../../managers/GameManager";
import { Location } from "../../types/geography";
import { Interactable } from "../../types/interactables";
import { Item } from "../../types/items";
import { ActionScene } from "./Action";

type WaterType = "POND" | "RIVER_UPSTREAM" | "RIVER_DOWNSTREAM" | "OCEAN";
type FishConfig = {
    waterType: WaterType;
    fish: string;
};

export default class Fish extends ActionScene {
    name = "Cast rod";
    private biteChance: number = 0.83;
    private waterType: WaterType;
    private fishConfig: FishConfig[] = [
        { waterType: "POND", fish: "CARP" },
        { waterType: "RIVER_UPSTREAM", fish: "TROUT" },
        { waterType: "RIVER_UPSTREAM", fish: "SALMON" },
        { waterType: "RIVER_DOWNSTREAM", fish: "BREAM" },
        { waterType: "OCEAN", fish: "BASS" },
    ];

    constructor(manager: GameManager, location: Location, interactable: Interactable, waterType: WaterType) {
        super(manager, location, interactable);
        this.waterType = waterType;
    }

    public async render() {
        const { character } = this.manager.useSession();
        // if (character.hasInventoryItem("FISHING_ROD") === false) {
        //     await this.ui.writeLineAnimated("That may be challenging without a rod.");
        //     await this.ui.continue();
        //     return this.manager.back();
        // }

        // // Move this to traits (inFishingBait)
        // if (character.hasInventoryItem("EARTHWORM") === false) {
        //     await this.ui.writeLineAnimated("You have nothing to use as bait right now.");
        //     await this.ui.continue();
        //     return this.manager.back();
        // }
        await this.ui.writeLineAnimated("Casting rod");
        this.ui.audio.play("plop");
        character.removeInventoryItem("EARTHWORM");
        this.ui.write(".");
        this.ui.line();
        await this.ui.wait(1);
        this.ui.write(".");
        this.ui.line();
        await this.ui.wait(1);
        let chances = 0;
        while (true) {
            chances++;
            const chance = Math.random();
            if (chance > this.biteChance || chances > 9) {
                this.ui.line();
                this.ui.audio.play("splash");
                this.ui.writeLine("GOT A BITE!");
                const start = Date.now();
                await this.ui.onKey();
                this.ui.line();
                if (Date.now() - start > 1000) {
                    this.ui.clear();
                    await this.ui.writeLineAnimated("So close! That one just got away.");
                    await this.ui.continue();
                    return this.manager.back();
                }
                break;
            }
            this.ui.writeLine(".");
            await this.ui.wait(1);
        }

        this.ui.clear();
        await this.ui.writeLineAnimated("He's on the hook! Time to reel him in!");
        await this.ui.continue();
        this.ui.clear();

        const item = this.calculateFishType();
        await this.ui.writeLineAnimated(`Caught a ${item.name}!`);
        this.session.character.addInventoryItem(item.key);
        this.duration += 15;
        await this.ui.continue();
        return this.manager.back();
    }

    private calculateFishType(): Item {
        const options = this.fishConfig.filter(({ waterType }) => waterType === this.waterType);
        const item = this.manager.data.items.findOneByKey(options[0].fish);
        return item;
    }
}
