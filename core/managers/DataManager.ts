import realms from "../data/geography/realms";
import shires from "../data/geography/shires";
import parishes from "../data/geography/parishes";
import locations from "../data/geography/locations";
import interactables from "../data/interactables/interactables";
import items from "../data/items/items";
import parishMaps from "../data/geography/parishMaps";
import LocationRepository from "../repositories/LocationRepository";
import ParishRepository from "../repositories/ParishRepository";
import ShireRepository from "../repositories/ShireRepository";
import RealmRepository from "../repositories/RealmRepository";
import InteractableRepository from "../repositories/InteractableRepository";
import ItemRepository from "../repositories/ItemRepository";
import ParishMapRepository from "../repositories/ParishMapRepository";

export default class DataManager {
    realms: RealmRepository = new RealmRepository(realms);
    shires: ShireRepository = new ShireRepository(shires);
    parishes: ParishRepository = new ParishRepository(parishes);
    locations: LocationRepository = new LocationRepository(locations);
    interactables: InteractableRepository = new InteractableRepository(interactables);
    items: ItemRepository = new ItemRepository(items);
    parishMaps: ParishMapRepository = new ParishMapRepository(parishMaps);
}
