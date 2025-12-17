import Repository from "./Repository";
import { Parish } from "../types/geography";

export default class ParishRepository extends Repository<Parish> {
    public findOneByKey(key: string): Parish {
        return this.findOneRequired({ key: { $eq: key } });
    }
}
