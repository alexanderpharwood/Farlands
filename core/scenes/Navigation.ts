import Scene from "./Scene";
import { Renderable, SceneType } from "../types/scene";
import GameManager from "../managers/GameManager";
import { Location, Parish, ParishMap, Realm, Shire } from "../types/geography";

type NavigationData = {
    north?: { location: Location; parish: Parish };
    east?: { location: Location; parish: Parish };
    south?: { location: Location; parish: Parish };
    west?: { location: Location; parish: Parish };
};

type Data = {
    navigation: NavigationData;
    location: Location;
    parish: Parish;
    shire: Shire;
    realm: Realm;
    parishMap: ParishMap;
};

export class Navigation extends Scene<Data> implements Renderable {
    title = "Navigation";
    type = SceneType.Navigation;
    private location: Location;

    constructor(manager: GameManager, location: Location) {
        super(manager);
        this.location = location;
    }

    public async prepare() {
        const navigation: NavigationData = {};
        if (this.location.navigation.north !== undefined) {
            const location = this.manager.data.locations.findOneByKey(this.location.navigation.north);
            const parish = this.manager.data.parishes.findOneByKey(location.parish);
            navigation.north = {
                location,
                parish,
            };
        }
        if (this.location.navigation.east !== undefined) {
            const location = this.manager.data.locations.findOneByKey(this.location.navigation.east);
            const parish = this.manager.data.parishes.findOneByKey(location.parish);
            navigation.east = {
                location,
                parish,
            };
        }
        if (this.location.navigation.south !== undefined) {
            const location = this.manager.data.locations.findOneByKey(this.location.navigation.south);
            const parish = this.manager.data.parishes.findOneByKey(location.parish);
            navigation.south = {
                location,
                parish,
            };
        }
        if (this.location.navigation.west !== undefined) {
            const location = this.manager.data.locations.findOneByKey(this.location.navigation.west);
            const parish = this.manager.data.parishes.findOneByKey(location.parish);
            navigation.west = {
                location,
                parish,
            };
        }

        const parish = this.manager.data.parishes.findOneByKey(this.location.parish);
        const shire = this.manager.data.shires.findOneByKey(parish.shire);
        const realm = this.manager.data.realms.findOneByKey(shire.realm);
        const parishMap = this.manager.data.parishMaps.findOneByParish(parish.key);

        this.initialiseData({ navigation, location: this.location, parish, shire, realm, parishMap });
    }

    async render() {
        this.showCharacterHeader();
        this.showTitle();
        this.ui.writeLine("Current location: " + this.location.name);
        this.ui.writeLine("Parish: " + this.useData().parish.name);
        this.ui.writeLine("Shire: " + this.useData().shire.name);
        this.ui.writeLine("Realm: " + this.useData().realm.name);
        this.ui.line();
        const choice = await this.ui.select({
            Navigate: this.navigate,
            Map: this.map,
        });

        if (choice === null) {
            return this.manager.back();
        }

        await choice.bind(this)();
    }

    async navigate() {
        this.ui.clear();
        this.showCharacterHeader();
        this.ui.writeLine("Where do you want to go?");
        this.ui.line();
        const choices: Record<string, Location> = {};
        const { north, east, south, west } = this.useData().navigation;
        if (north) {
            choices[`North: ${north.location.name} (${north.parish.name})`] = north.location;
        }
        if (east) {
            choices[`East: ${east.location.name} (${east.parish.name})`] = east.location;
        }
        if (south) {
            choices[`South ${south.location.name} (${south.parish.name})`] = south.location;
        }
        if (west) {
            choices[`West: ${west.location.name} (${west.parish.name})`] = west.location;
        }

        const choice = await this.ui.select(choices);
        if (choice === null) {
            return;
        }

        this.ui.clear();
        await this.ui.loading(3);
        if (this.location.parish !== choice.parish) {
            this.session.clock.addMinutes(30);
            const newParish = this.manager.data.parishes.findOneByKey(choice.parish);
            this.ui.clear();
            await this.ui.writeLineAnimated(`Entering ${newParish.name}`);
            this.ui.line();
            await this.ui.writeLineAnimated(newParish.description);
            await this.ui.continue();
        }
        this.session.character.setLocation(choice.key);
        this.manager.back();
    }

    public async map() {
        this.ui.clear();
        this.showCharacterHeader();
        this.ui.writeLine("Map of " + this.useData().parish.name);
        this.ui.line();
        this.ui.writeLines(this.useData().parishMap.map);
        this.ui.line();
        await this.ui.continue();
    }
}
