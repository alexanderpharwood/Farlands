import Repository from "./Repository";
import { ParishMap } from "../types/geography";

export default class ParishMapRepository extends Repository<ParishMap> {
    public findOneByParish(key: string): ParishMap {
        return this.findOneRequired({ parish: { $eq: key } });
    }
}
