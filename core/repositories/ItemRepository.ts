import Repository from "./Repository";
import { Item } from "../types/items";

export default class ItemRepository extends Repository<Item> {
    public findOneByKey(key: string): Item {
        return this.findOneRequired({ key: { $eq: key } });
    }

    public findManyByKeys(keys: string[]): Item[] {
        return this.find({ key: { $in: keys } });
    }
}
