import { InteractableScene } from "./Interactable";
import { InteractableActionVerb } from "../../types/interactables";
import { Parish, Location } from "../../types/geography";
import { ActionScene } from "../actions/Action";
import { SceneType } from "../../types/scene";

type Destination = {
    location: Location;
    parish: Parish;
};

type Data = {
    destinations: Destination[];
};

export class RiverBilFerry extends InteractableScene<Data> {
    async prepare() {
        this.setAction(InteractableActionVerb.Travel, new Travel(this.manager, this.location, this.interactable));
    }
}

class Travel extends ActionScene<Data> {
    name = "Travel";

    async prepare() {
        const locationKeys = ["BILBROOK_THE_LOCK", "BILBURY_DOCKS"];
        const destinations: Destination[] = [];
        for (const key of locationKeys) {
            if (this.session.character.data.location === key) {
                // You are already here, so do not show as a destination
                continue;
            }
            const location = this.manager.data.locations.findOneByKey(key);
            const parish = this.manager.data.parishes.findOneByKey(location.parish);
            destinations.push({ location, parish });
        }

        this.initialiseData({ destinations });
    }

    public async render() {
        super.render();
        this.ui.writeLine("Select a destination");
        this.ui.line();
        const options: Record<string, Destination> = {};
        for (const option of this.useData().destinations) {
            options[`${option.location.name}, ${option.parish.name}`] = option;
        }
        const choice = await this.ui.select(options);
        if (choice === null) {
            return this.manager.back();
        }

        this.ui.clear();
        const travelPrice = 50;
        this.ui.writeLine(`Pay ${this.ui.currency(travelPrice)} to travel?`);
        const pay = await this.ui.confirm();
        if (pay === false) {
            return this.manager.back();
        }

        if (this.session.character.canAfford(travelPrice) === false) {
            this.ui.clear();
            await this.ui.writeLineAnimated(`You've not enough coin.`);
            await this.ui.continue();
            return this.manager.back();
        }

        this.session.character.subtractCoins(travelPrice);
        this.ui.clear();
        await this.ui.loading(3);
        if (this.location.parish !== choice.parish.key) {
            this.session.clock.addMinutes(30);
            const newParish = this.manager.data.parishes.findOneByKey(choice.parish.key);
            this.ui.clear();
            await this.ui.writeLineAnimated(`Entering ${newParish.name}`);
            this.ui.line();
            await this.ui.writeLineAnimated(newParish.description);
            await this.ui.continue();
        }

        this.session.character.setLocation(choice.location.key);
        this.manager.backToType(SceneType.Location);
    }
}
