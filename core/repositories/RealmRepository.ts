import Repository from "./Repository";
import { Realm } from "../types/geography";

export default class RealmRepository extends Repository<Realm> {
    public findOneByKey(key: string): Realm {
        return this.findOneRequired({ key: { $eq: key } });
    }
}
