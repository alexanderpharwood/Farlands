import Scene from "./Scene";
import { Renderable, SceneType } from "../types/scene";
import { Interact } from "./Interact";
import { Inventory } from "./Inventory";
import { Navigation } from "./Navigation";
import { Location, Parish, Realm, Shire } from "../types/geography";
import { Interactable } from "../types/interactables";
import { WeatherData } from "../types/session";

type Data = {
    location: Location;
    parish: Parish;
    shire: Shire;
    realm: Realm;
    interactables: Interactable[];
    weather: WeatherData;
};

export class LocationScene extends Scene<Data> implements Renderable {
    type = SceneType.Location;

    public async prepare() {
        const location = this.manager.data.locations.findOneByKey(this.manager.useSession().character.data.location);
        const parish = this.manager.data.parishes.findOneByKey(location.parish);
        const shire = this.manager.data.shires.findOneByKey(parish.shire);
        const realm = this.manager.data.realms.findOneByKey(shire.realm);
        const interactables = this.manager.data.interactables.findManyByKeys(location.interactables);

        this.initialiseData({
            location,
            interactables,
            parish,
            shire,
            realm,
            weather: this.session.weather.getForLocation(location, this.session.clock),
        });
        this.setTitle(`${this.useData().location.name}, ${this.useData().parish.name}`);
    }

    public async render() {
        this.showCharacterHeader();
        this.showTitle();
        this.ui.line();
        this.ui.writeLine(this.useData().location.description);
        this.ui.line();
        this.ui.writeLine("Nearby:");
        for (const interactable of this.useData().interactables) {
            this.ui.writeLine(interactable.name);
        }
        this.ui.line();
        this.ui.line();

        const choice = await this.ui.select(
            {
                Interact: new Interact(this.manager, this.useData().location, this.useData().interactables),
                Inventory: new Inventory(this.manager),
                Navigation: new Navigation(this.manager, this.useData().location),
            },
            true
        );

        this.manager.next(choice);
    }
}
