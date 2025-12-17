import Repository from "./Repository";
import { Interactable, InteractableKey } from "../types/interactables";

export default class InteractableRepository extends Repository<Interactable> {
    public findOneByKey(key: InteractableKey): Interactable {
        return this.findOneRequired({ key: { $eq: key } });
    }

    public findManyByKeys(keys: InteractableKey[]): Interactable[] {
        return this.find({ key: { $in: keys } });
    }
}
